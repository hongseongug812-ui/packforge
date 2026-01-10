// WebRTC Voice Chat Service
import { io, Socket } from 'socket.io-client';

export interface VoiceParticipant {
    id: string;
    name: string;
    muted: boolean;
    deafened: boolean;
}

type VoiceStatusHandler = (status: 'disconnected' | 'connecting' | 'connected') => void;
type ParticipantsHandler = (data: { roomId: string; participants: VoiceParticipant[] }) => void;
type UserJoinedHandler = (data: { roomId: string; user: VoiceParticipant; participants: VoiceParticipant[] }) => void;
type UserLeftHandler = (data: { roomId: string; oderId: string; participants: VoiceParticipant[] }) => void;

class VoiceChatService {
    private socket: Socket | null = null;
    private peerConnections: Map<string, RTCPeerConnection> = new Map();
    private localStream: MediaStream | null = null;
    private remoteStreams: Map<string, MediaStream> = new Map();
    private currentRoomId: string | null = null;
    private userId: string = '';
    private isMuted: boolean = false;
    private isDeafened: boolean = false;

    private statusHandlers: VoiceStatusHandler[] = [];
    private participantsHandlers: ParticipantsHandler[] = [];
    private userJoinedHandlers: UserJoinedHandler[] = [];
    private userLeftHandlers: UserLeftHandler[] = [];

    private serverUrl = 'http://localhost:4000';

    private rtcConfig: RTCConfiguration = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
        ],
    };

    async init(socket: Socket, userId: string): Promise<void> {
        this.socket = socket;
        this.userId = userId;

        // Set up event handlers
        this.socket.on('voice_participants', (data: { roomId: string; participants: VoiceParticipant[] }) => {
            this.participantsHandlers.forEach(h => h(data));
        });

        this.socket.on('voice_user_joined', (data: { roomId: string; user: VoiceParticipant; participants: VoiceParticipant[] }) => {
            this.userJoinedHandlers.forEach(h => h(data));
            // Create offer for new user
            if (data.user.id !== this.userId && this.currentRoomId === data.roomId) {
                this.createOffer(data.user.id);
            }
        });

        this.socket.on('voice_user_left', (data: { roomId: string; oderId: string; participants: VoiceParticipant[] }) => {
            this.userLeftHandlers.forEach(h => h(data));
            this.closePeerConnection(data.oderId);
        });

        this.socket.on('voice_offer', async (data: { roomId: string; fromUserId: string; fromUserName: string; offer: RTCSessionDescriptionInit }) => {
            await this.handleOffer(data.fromUserId, data.offer);
        });

        this.socket.on('voice_answer', async (data: { roomId: string; fromUserId: string; answer: RTCSessionDescriptionInit }) => {
            await this.handleAnswer(data.fromUserId, data.answer);
        });

        this.socket.on('voice_ice_candidate', async (data: { roomId: string; fromUserId: string; candidate: RTCIceCandidateInit }) => {
            await this.handleIceCandidate(data.fromUserId, data.candidate);
        });

        this.socket.on('voice_user_muted', (data: { roomId: string; oderId: string; muted: boolean }) => {
            // Update participant list
        });
    }

    async joinVoiceChannel(roomId: string): Promise<boolean> {
        if (!this.socket) return false;

        try {
            // Get user media
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                },
                video: false,
            });

            this.currentRoomId = roomId;
            this.socket.emit('voice_join', { roomId });
            this.notifyStatus('connected');

            console.log('[Voice] Joined voice channel:', roomId);
            return true;
        } catch (error) {
            console.error('[Voice] Failed to get user media:', error);
            return false;
        }
    }

    leaveVoiceChannel(): void {
        if (!this.socket || !this.currentRoomId) return;

        this.socket.emit('voice_leave', { roomId: this.currentRoomId });

        // Stop local stream
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = null;
        }

        // Close all peer connections
        this.peerConnections.forEach((pc, oderId) => {
            pc.close();
        });
        this.peerConnections.clear();
        this.remoteStreams.clear();

        this.currentRoomId = null;
        this.notifyStatus('disconnected');

        console.log('[Voice] Left voice channel');
    }

    private async createOffer(targetUserId: string): Promise<void> {
        const pc = this.createPeerConnection(targetUserId);

        try {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            this.socket?.emit('voice_offer', {
                roomId: this.currentRoomId,
                targetUserId,
                offer,
            });
        } catch (error) {
            console.error('[Voice] Error creating offer:', error);
        }
    }

    private async handleOffer(fromUserId: string, offer: RTCSessionDescriptionInit): Promise<void> {
        const pc = this.createPeerConnection(fromUserId);

        try {
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            this.socket?.emit('voice_answer', {
                roomId: this.currentRoomId,
                targetUserId: fromUserId,
                answer,
            });
        } catch (error) {
            console.error('[Voice] Error handling offer:', error);
        }
    }

    private async handleAnswer(fromUserId: string, answer: RTCSessionDescriptionInit): Promise<void> {
        const pc = this.peerConnections.get(fromUserId);
        if (!pc) return;

        try {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
        } catch (error) {
            console.error('[Voice] Error handling answer:', error);
        }
    }

    private async handleIceCandidate(fromUserId: string, candidate: RTCIceCandidateInit): Promise<void> {
        const pc = this.peerConnections.get(fromUserId);
        if (!pc) return;

        try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
            console.error('[Voice] Error adding ICE candidate:', error);
        }
    }

    private createPeerConnection(userId: string): RTCPeerConnection {
        // Close existing connection if any
        if (this.peerConnections.has(userId)) {
            this.peerConnections.get(userId)?.close();
        }

        const pc = new RTCPeerConnection(this.rtcConfig);
        this.peerConnections.set(userId, pc);

        // Add local stream tracks
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => {
                pc.addTrack(track, this.localStream!);
            });
        }

        // Handle ICE candidates
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                this.socket?.emit('voice_ice_candidate', {
                    roomId: this.currentRoomId,
                    targetUserId: userId,
                    candidate: event.candidate.toJSON(),
                });
            }
        };

        // Handle remote stream
        pc.ontrack = (event) => {
            const remoteStream = event.streams[0];
            this.remoteStreams.set(userId, remoteStream);

            // Play audio
            const audio = new Audio();
            audio.srcObject = remoteStream;
            audio.play().catch(console.error);

            console.log('[Voice] Received remote stream from:', userId);
        };

        pc.onconnectionstatechange = () => {
            console.log(`[Voice] Connection state with ${userId}:`, pc.connectionState);
        };

        return pc;
    }

    private closePeerConnection(userId: string): void {
        const pc = this.peerConnections.get(userId);
        if (pc) {
            pc.close();
            this.peerConnections.delete(userId);
        }
        this.remoteStreams.delete(userId);
    }

    toggleMute(): boolean {
        this.isMuted = !this.isMuted;

        if (this.localStream) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = !this.isMuted;
            });
        }

        if (this.socket && this.currentRoomId) {
            this.socket.emit('voice_mute', { roomId: this.currentRoomId, muted: this.isMuted });
        }

        return this.isMuted;
    }

    toggleDeafen(): boolean {
        this.isDeafened = !this.isDeafened;

        // Mute all remote streams
        this.remoteStreams.forEach((stream) => {
            stream.getAudioTracks().forEach(track => {
                track.enabled = !this.isDeafened;
            });
        });

        if (this.socket && this.currentRoomId) {
            this.socket.emit('voice_deafen', { roomId: this.currentRoomId, deafened: this.isDeafened });
        }

        return this.isDeafened;
    }

    getParticipants(roomId: string): void {
        this.socket?.emit('voice_get_participants', roomId);
    }

    // Event handlers
    onStatus(handler: VoiceStatusHandler): () => void {
        this.statusHandlers.push(handler);
        return () => { this.statusHandlers = this.statusHandlers.filter(h => h !== handler); };
    }

    onParticipants(handler: ParticipantsHandler): () => void {
        this.participantsHandlers.push(handler);
        return () => { this.participantsHandlers = this.participantsHandlers.filter(h => h !== handler); };
    }

    onUserJoined(handler: UserJoinedHandler): () => void {
        this.userJoinedHandlers.push(handler);
        return () => { this.userJoinedHandlers = this.userJoinedHandlers.filter(h => h !== handler); };
    }

    onUserLeft(handler: UserLeftHandler): () => void {
        this.userLeftHandlers.push(handler);
        return () => { this.userLeftHandlers = this.userLeftHandlers.filter(h => h !== handler); };
    }

    private notifyStatus(status: 'disconnected' | 'connecting' | 'connected'): void {
        this.statusHandlers.forEach(h => h(status));
    }

    get muted(): boolean { return this.isMuted; }
    get deafened(): boolean { return this.isDeafened; }
    get inVoice(): boolean { return this.currentRoomId !== null; }
    get currentRoom(): string | null { return this.currentRoomId; }
}

export const voiceChatService = new VoiceChatService();
