import { useState, useEffect } from 'react';
import { Mic, MicOff, Headphones, HeadphoneOff, PhoneOff, Volume2 } from 'lucide-react';
import { voiceChatService, type VoiceParticipant } from '../../services/voiceChatService';
import { useBrandStore } from '../../store/useBrandStore';

interface VoiceChannelProps {
    roomId: string;
    roomName: string;
    socket: any;
    userId: string;
    userName: string;
}

export default function VoiceChannel({ roomId, roomName, socket, userId, userName }: VoiceChannelProps) {
    const { primaryColor } = useBrandStore();
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isDeafened, setIsDeafened] = useState(false);
    const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Check if this channel is the active one
    const isActiveChannel = voiceChatService.currentRoom === roomId;

    useEffect(() => {
        if (!socket) return;

        // Only init once
        voiceChatService.init(socket, userId);

        const unsubStatus = voiceChatService.onStatus((status) => {
            // Only update if this is our room
            if (voiceChatService.currentRoom === roomId) {
                setIsConnected(status === 'connected');
                setIsConnecting(status === 'connecting');
            } else {
                setIsConnected(false);
                setIsConnecting(false);
            }
        });

        const unsubParticipants = voiceChatService.onParticipants((data) => {
            if (data.roomId === roomId) {
                setParticipants(data.participants);
            }
        });

        const unsubJoined = voiceChatService.onUserJoined((data) => {
            if (data.roomId === roomId) {
                setParticipants(data.participants);
            }
        });

        const unsubLeft = voiceChatService.onUserLeft((data) => {
            if (data.roomId === roomId) {
                setParticipants(data.participants);
            }
        });

        // Get participants for this room
        voiceChatService.getParticipants(roomId);

        return () => {
            unsubStatus();
            unsubParticipants();
            unsubJoined();
            unsubLeft();
        };
    }, [roomId, socket, userId]);

    const handleJoin = async () => {
        if (isConnected || isConnecting) return;

        // Leave any existing channel first
        if (voiceChatService.inVoice) {
            voiceChatService.leaveVoiceChannel();
        }

        setIsConnecting(true);
        setError(null);

        try {
            const success = await voiceChatService.joinVoiceChannel(roomId);
            if (success) {
                setIsConnected(true);
            } else {
                setError('마이크 접근이 거부됨');
            }
        } catch (err) {
            setError('연결 실패');
        }

        setIsConnecting(false);
    };

    const handleLeave = () => {
        voiceChatService.leaveVoiceChannel();
        setIsConnected(false);
    };

    const handleToggleMute = (e: React.MouseEvent) => {
        e.stopPropagation();
        const muted = voiceChatService.toggleMute();
        setIsMuted(muted);
    };

    const handleToggleDeafen = (e: React.MouseEvent) => {
        e.stopPropagation();
        const deafened = voiceChatService.toggleDeafen();
        setIsDeafened(deafened);
        if (deafened) setIsMuted(true);
    };

    const handleLeaveClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        handleLeave();
    };

    // Render participant
    const renderParticipant = (participant: VoiceParticipant) => {
        const isMe = participant.id === userId;

        return (
            <div
                key={participant.id}
                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-100"
            >
                <div className="relative w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                    style={{ backgroundColor: primaryColor }}>
                    {participant.name[0].toUpperCase()}
                    {participant.muted && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-white rounded-full flex items-center justify-center border border-slate-200">
                            <MicOff className="w-2 h-2 text-red-500" />
                        </div>
                    )}
                </div>
                <span className="text-xs text-slate-700">
                    {participant.name}
                    {isMe && <span className="text-slate-400 ml-1">(나)</span>}
                </span>
            </div>
        );
    };

    return (
        <div className="rounded-lg">
            {/* Voice Channel Header - Click to Join */}
            <button
                onClick={handleJoin}
                disabled={isConnecting}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-lg transition-colors ${isActiveChannel
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'hover:bg-slate-100 text-slate-600'
                    }`}
            >
                <Volume2 className={`w-4 h-4 ${isActiveChannel ? 'text-green-600' : 'text-slate-400'}`} />
                <span className="text-sm font-medium flex-1 truncate">{roomName}</span>
                {isConnecting && (
                    <span className="w-3 h-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                )}
                {isActiveChannel && (
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                )}
            </button>

            {/* Participants List */}
            {participants.length > 0 && (
                <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-slate-200 pl-2">
                    {participants.map(renderParticipant)}
                </div>
            )}

            {/* Error Display */}
            {error && (
                <div className="px-2 py-1 text-xs text-red-500">{error}</div>
            )}

            {/* Voice Controls - Show only when connected to THIS channel */}
            {isActiveChannel && isConnected && (
                <div className="mt-2 p-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs text-green-700 font-medium">연결됨</span>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={handleToggleMute}
                                className={`p-1.5 rounded-lg transition-colors ${isMuted
                                        ? 'bg-red-100 text-red-600'
                                        : 'hover:bg-slate-200 text-slate-500'
                                    }`}
                                title={isMuted ? '마이크 켜기' : '마이크 끄기'}
                            >
                                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </button>

                            <button
                                onClick={handleToggleDeafen}
                                className={`p-1.5 rounded-lg transition-colors ${isDeafened
                                        ? 'bg-red-100 text-red-600'
                                        : 'hover:bg-slate-200 text-slate-500'
                                    }`}
                                title={isDeafened ? '소리 켜기' : '소리 끄기'}
                            >
                                {isDeafened ? <HeadphoneOff className="w-4 h-4" /> : <Headphones className="w-4 h-4" />}
                            </button>

                            <button
                                onClick={handleLeaveClick}
                                className="p-1.5 rounded-lg hover:bg-red-100 text-slate-500 hover:text-red-600 transition-colors"
                                title="나가기"
                            >
                                <PhoneOff className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
