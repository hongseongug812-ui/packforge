import { useState, useEffect, useRef } from 'react';
import {
    Mic, MicOff, Headphones, HeadphoneOff, PhoneOff, Settings,
    Volume2, VolumeX, Signal, Wifi
} from 'lucide-react';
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
    const [speakingUsers, setSpeakingUsers] = useState<Set<string>>(new Set());
    const [connectionQuality, setConnectionQuality] = useState<'good' | 'medium' | 'poor'>('good');
    const [error, setError] = useState<string | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        if (!socket) return;

        voiceChatService.init(socket, userId);

        voiceChatService.onStatus((status) => {
            setIsConnected(status === 'connected');
            setIsConnecting(status === 'connecting');
        });

        voiceChatService.onParticipants((data) => {
            if (data.roomId === roomId) {
                setParticipants(data.participants);
            }
        });

        voiceChatService.onUserJoined((data) => {
            if (data.roomId === roomId) {
                setParticipants(data.participants);
            }
        });

        voiceChatService.onUserLeft((data) => {
            if (data.roomId === roomId) {
                setParticipants(data.participants);
            }
        });

        voiceChatService.getParticipants(roomId);

        return () => {
            if (voiceChatService.inVoice) {
                voiceChatService.leaveVoiceChannel();
            }
        };
    }, [roomId, socket, userId]);

    const handleJoin = async () => {
        if (isConnected) return;

        setIsConnecting(true);
        setError(null);

        try {
            const success = await voiceChatService.joinVoiceChannel(roomId);
            if (!success) {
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

    const handleToggleMute = () => {
        const muted = voiceChatService.toggleMute();
        setIsMuted(muted);
    };

    const handleToggleDeafen = () => {
        const deafened = voiceChatService.toggleDeafen();
        setIsDeafened(deafened);
        if (deafened) setIsMuted(true);
    };

    // Render participant in Discord style
    const renderParticipant = (participant: VoiceParticipant) => {
        const isSpeaking = speakingUsers.has(participant.id);
        const isMe = participant.id === userId;

        return (
            <div
                key={participant.id}
                className={`flex items-center gap-2 px-2 py-1.5 rounded group hover:bg-white/5 ${isSpeaking ? 'bg-green-500/10' : ''}`}
            >
                <div className={`relative w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${isSpeaking ? 'ring-2 ring-green-500' : ''}`}
                    style={{ backgroundColor: '#5865F2' }}>
                    {participant.name[0].toUpperCase()}
                    {participant.muted && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#2B2D31] rounded-full flex items-center justify-center">
                            <MicOff className="w-2.5 h-2.5 text-red-500" />
                        </div>
                    )}
                    {participant.deafened && !participant.muted && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#2B2D31] rounded-full flex items-center justify-center">
                            <HeadphoneOff className="w-2.5 h-2.5 text-red-500" />
                        </div>
                    )}
                </div>
                <span className={`text-sm ${isSpeaking ? 'text-green-400' : 'text-gray-300'}`}>
                    {participant.name}
                    {isMe && <span className="text-gray-500 ml-1">(나)</span>}
                </span>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full bg-[#2B2D31]">
            {/* Voice Channel Header - Click to Join */}
            <button
                onClick={handleJoin}
                disabled={isConnecting || isConnected}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left hover:bg-[#35373C] rounded group ${isConnected ? 'text-green-400' : 'text-gray-400'}`}
            >
                <Volume2 className="w-5 h-5" />
                <span className="text-sm font-medium flex-1 truncate">{roomName}</span>
                {isConnecting && (
                    <span className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                )}
            </button>

            {/* Participants List */}
            {(isConnected || participants.length > 0) && (
                <div className="ml-5 border-l-2 border-[#3F4147] pl-2 space-y-0.5">
                    {participants.map(renderParticipant)}
                </div>
            )}

            {/* Error Display */}
            {error && (
                <div className="px-2 py-1 text-xs text-red-400">{error}</div>
            )}

            {/* Bottom Voice Controls - Discord Style */}
            {isConnected && (
                <div className="mt-auto bg-[#232428] px-2 py-2">
                    {/* Connection Info */}
                    <div className="flex items-center gap-2 mb-2 px-1">
                        <div className="flex items-center gap-1">
                            <span className={`w-2 h-2 rounded-full ${connectionQuality === 'good' ? 'bg-green-500' : connectionQuality === 'medium' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                            <span className="text-xs text-green-500 font-medium">음성 연결됨</span>
                        </div>
                        <span className="text-xs text-gray-500 truncate flex-1">{roomName}</span>
                    </div>

                    {/* User Info and Controls */}
                    <div className="flex items-center gap-2">
                        <div className="flex-1 flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
                                style={{ backgroundColor: '#5865F2' }}>
                                {userName[0].toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-white font-medium truncate">{userName}</p>
                                <p className="text-xs text-gray-400 truncate">#{userId.split('@')[0]}</p>
                            </div>
                        </div>

                        {/* Control Buttons */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={handleToggleMute}
                                className={`p-1.5 rounded hover:bg-[#3F4147] ${isMuted ? 'text-red-500 bg-red-500/20' : 'text-gray-400'}`}
                                title={isMuted ? '마이크 켜기' : '마이크 끄기'}
                            >
                                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                            </button>

                            <button
                                onClick={handleToggleDeafen}
                                className={`p-1.5 rounded hover:bg-[#3F4147] ${isDeafened ? 'text-red-500 bg-red-500/20' : 'text-gray-400'}`}
                                title={isDeafened ? '헤드셋 켜기' : '헤드셋 끄기'}
                            >
                                {isDeafened ? <HeadphoneOff className="w-5 h-5" /> : <Headphones className="w-5 h-5" />}
                            </button>

                            <button
                                onClick={handleLeave}
                                className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-500"
                                title="통화 종료"
                            >
                                <PhoneOff className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
