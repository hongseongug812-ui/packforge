import { useState, useEffect } from 'react';
import { Mic, MicOff, Headphones, HeadphoneOff, PhoneOff, Phone, Users, Volume2 } from 'lucide-react';
import { voiceChatService, type VoiceParticipant } from '../../services/voiceChatService';
import { useBrandStore } from '../../store/useBrandStore';

interface VoiceChatProps {
    roomId: string;
    roomName: string;
    socket: any;
    userId: string;
    onClose?: () => void;
}

export default function VoiceChat({ roomId, roomName, socket, userId, onClose }: VoiceChatProps) {
    const { primaryColor } = useBrandStore();
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isDeafened, setIsDeafened] = useState(false);
    const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Initialize voice service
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

        // Get initial participants
        voiceChatService.getParticipants(roomId);

        return () => {
            if (voiceChatService.inVoice) {
                voiceChatService.leaveVoiceChannel();
            }
        };
    }, [roomId, socket, userId]);

    const handleJoin = async () => {
        setIsConnecting(true);
        setError(null);

        try {
            const success = await voiceChatService.joinVoiceChannel(roomId);
            if (!success) {
                setError('마이크 접근이 거부되었습니다');
            }
        } catch (err) {
            setError('음성 채널 연결에 실패했습니다');
        }

        setIsConnecting(false);
    };

    const handleLeave = () => {
        voiceChatService.leaveVoiceChannel();
        setIsConnected(false);
        onClose?.();
    };

    const handleToggleMute = () => {
        const muted = voiceChatService.toggleMute();
        setIsMuted(muted);
    };

    const handleToggleDeafen = () => {
        const deafened = voiceChatService.toggleDeafen();
        setIsDeafened(deafened);
    };

    if (!isConnected) {
        return (
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 text-white">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                        <Volume2 className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold">{roomName}</h3>
                        <p className="text-xs text-slate-400">음성 채널</p>
                    </div>
                </div>

                {participants.length > 0 && (
                    <div className="mb-4">
                        <p className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                            <Users className="w-3 h-3" /> {participants.length}명 참여 중
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {participants.map(p => (
                                <div key={p.id} className="flex items-center gap-2 bg-slate-700 rounded-full px-3 py-1">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="text-sm">{p.name}</span>
                                    {p.muted && <MicOff className="w-3 h-3 text-red-400" />}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {error && (
                    <p className="text-red-400 text-sm mb-3">{error}</p>
                )}

                <button
                    onClick={handleJoin}
                    disabled={isConnecting}
                    className="w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                    style={{ backgroundColor: primaryColor }}
                >
                    {isConnecting ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            연결 중...
                        </>
                    ) : (
                        <>
                            <Phone className="w-5 h-5" />
                            음성 채널 참여
                        </>
                    )}
                </button>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                        <Volume2 className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold">{roomName}</h3>
                        <p className="text-xs text-green-100">🔊 연결됨</p>
                    </div>
                </div>
                <span className="px-2 py-1 bg-white/20 rounded-full text-xs">
                    {participants.length}명
                </span>
            </div>

            {/* Participants */}
            <div className="space-y-2 mb-4 max-h-32 overflow-y-auto">
                {participants.map(p => (
                    <div key={p.id} className="flex items-center justify-between bg-white/10 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
                                {p.name[0]}
                            </div>
                            <span className="text-sm font-medium">{p.name}</span>
                            {p.id === userId && <span className="text-xs text-green-200">(나)</span>}
                        </div>
                        <div className="flex items-center gap-1">
                            {p.muted && <MicOff className="w-4 h-4 text-red-300" />}
                            {p.deafened && <HeadphoneOff className="w-4 h-4 text-red-300" />}
                            {!p.muted && !p.deafened && (
                                <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
                <button
                    onClick={handleToggleMute}
                    className={`p-3 rounded-full transition-all ${isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-white/20 hover:bg-white/30'}`}
                    title={isMuted ? '마이크 켜기' : '마이크 끄기'}
                >
                    {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <button
                    onClick={handleToggleDeafen}
                    className={`p-3 rounded-full transition-all ${isDeafened ? 'bg-red-500 hover:bg-red-600' : 'bg-white/20 hover:bg-white/30'}`}
                    title={isDeafened ? '소리 켜기' : '소리 끄기'}
                >
                    {isDeafened ? <HeadphoneOff className="w-5 h-5" /> : <Headphones className="w-5 h-5" />}
                </button>

                <button
                    onClick={handleLeave}
                    className="p-3 rounded-full bg-red-500 hover:bg-red-600 transition-all"
                    title="나가기"
                >
                    <PhoneOff className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
