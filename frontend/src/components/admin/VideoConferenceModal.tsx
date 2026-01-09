import { useState, useEffect, useRef } from 'react';

interface VideoConferenceModalProps {
    isOpen: boolean;
    onClose: () => void;
    participantName?: string;
}

interface ChatMessage {
    id: string;
    sender: 'me' | 'other';
    text: string;
    time: string;
}

export default function VideoConferenceModal({ isOpen, onClose, participantName = '참여자' }: VideoConferenceModalProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const screenVideoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [callDuration, setCallDuration] = useState(0);
    const [isConnecting, setIsConnecting] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
        { id: '1', sender: 'other', text: '안녕하세요, 진료를 시작하겠습니다.', time: '00:01' },
    ]);
    const [newMessage, setNewMessage] = useState('');

    // Call timer
    useEffect(() => {
        if (!isOpen || isConnecting) return;
        const timer = setInterval(() => {
            setCallDuration(prev => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [isOpen, isConnecting]);

    // Camera access
    useEffect(() => {
        if (!isOpen) return;

        const startCamera = async () => {
            try {
                setIsConnecting(true);
                setError(null);
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });
                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
                setIsConnecting(false);
            } catch (err) {
                console.error('Camera access error:', err);
                setError('카메라 접근 권한이 필요합니다. 브라우저 설정에서 권한을 허용해주세요.');
                setIsConnecting(false);
            }
        };

        startCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            if (screenStream) {
                screenStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [isOpen]);

    // Cleanup on close
    const handleClose = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        if (screenStream) {
            screenStream.getTracks().forEach(track => track.stop());
        }
        setStream(null);
        setScreenStream(null);
        setCallDuration(0);
        setIsMuted(false);
        setIsCameraOn(true);
        setIsScreenSharing(false);
        setIsChatOpen(false);
        onClose();
    };

    // Mute toggle
    const toggleMute = () => {
        if (stream) {
            stream.getAudioTracks().forEach(track => {
                track.enabled = isMuted;
            });
        }
        setIsMuted(!isMuted);
    };

    // Camera toggle
    const toggleCamera = () => {
        if (stream) {
            stream.getVideoTracks().forEach(track => {
                track.enabled = !isCameraOn;
            });
        }
        setIsCameraOn(!isCameraOn);
    };

    // Screen share toggle
    const toggleScreenShare = async () => {
        if (isScreenSharing) {
            // Stop screen sharing
            if (screenStream) {
                screenStream.getTracks().forEach(track => track.stop());
            }
            setScreenStream(null);
            setIsScreenSharing(false);
        } else {
            // Start screen sharing
            try {
                const displayStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: false
                });
                setScreenStream(displayStream);
                if (screenVideoRef.current) {
                    screenVideoRef.current.srcObject = displayStream;
                }
                setIsScreenSharing(true);

                // Handle when user stops sharing via browser UI
                displayStream.getVideoTracks()[0].onended = () => {
                    setScreenStream(null);
                    setIsScreenSharing(false);
                };
            } catch (err) {
                console.error('Screen share error:', err);
                // User cancelled or error
            }
        }
    };

    // Send chat message
    const sendMessage = () => {
        if (!newMessage.trim()) return;

        const message: ChatMessage = {
            id: Date.now().toString(),
            sender: 'me',
            text: newMessage,
            time: formatTime(callDuration)
        };
        setChatMessages(prev => [...prev, message]);
        setNewMessage('');

        // Simulate auto-reply after 2 seconds
        setTimeout(() => {
            const replies = [
                '네, 이해했습니다.',
                '증상에 대해 더 자세히 말씀해주세요.',
                '알겠습니다. 처방전을 발행해드리겠습니다.',
            ];
            const autoReply: ChatMessage = {
                id: (Date.now() + 1).toString(),
                sender: 'other',
                text: replies[Math.floor(Math.random() * replies.length)],
                time: formatTime(callDuration + 2)
            };
            setChatMessages(prev => [...prev, autoReply]);
        }, 2000);
    };

    // Format time
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
            <div className="w-full max-w-5xl mx-4 flex gap-4">
                {/* Main Content */}
                <div className="flex-1">
                    {/* Header */}
                    <div className="flex items-center justify-between text-white mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                            <span className="text-lg font-semibold">화상 진료 중</span>
                            <span className="text-slate-400">• {formatTime(callDuration)}</span>
                        </div>
                        <span className="text-slate-300">상대방: {participantName}</span>
                    </div>

                    {/* Video Area */}
                    <div className="relative bg-slate-900 rounded-2xl overflow-hidden aspect-video">
                        {isConnecting ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center text-white">
                                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                    <p className="text-lg">카메라 연결 중...</p>
                                </div>
                            </div>
                        ) : error ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center text-white p-8">
                                    <div className="text-6xl mb-4">📷</div>
                                    <p className="text-lg text-red-400 mb-4">{error}</p>
                                    <button
                                        onClick={handleClose}
                                        className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600"
                                    >
                                        닫기
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Screen Share Video (when active) */}
                                {isScreenSharing && (
                                    <video
                                        ref={screenVideoRef}
                                        autoPlay
                                        playsInline
                                        className="w-full h-full object-contain bg-black"
                                    />
                                )}

                                {/* Main Video (Self) */}
                                {!isScreenSharing && (
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className={`w-full h-full object-cover ${!isCameraOn ? 'hidden' : ''}`}
                                    />
                                )}

                                {/* Camera Off Placeholder */}
                                {!isCameraOn && !isScreenSharing && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                                        <div className="text-center text-white">
                                            <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center text-4xl mb-4 mx-auto">
                                                👤
                                            </div>
                                            <p className="text-slate-400">카메라 꺼짐</p>
                                        </div>
                                    </div>
                                )}

                                {/* Self preview when screen sharing */}
                                {isScreenSharing && (
                                    <div className="absolute bottom-4 left-4 w-48 h-36 bg-slate-800 rounded-xl overflow-hidden border-2 border-blue-500 shadow-xl">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}

                                {/* Remote Participant (Mock) */}
                                <div className="absolute top-4 right-4 w-48 h-36 bg-slate-800 rounded-xl overflow-hidden border-2 border-slate-700 shadow-xl">
                                    <div className="w-full h-full flex items-center justify-center">
                                        <div className="text-center text-white">
                                            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-xl mb-1 mx-auto">
                                                🩺
                                            </div>
                                            <p className="text-xs text-slate-300">{participantName}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Status indicators */}
                                {isMuted && (
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-red-600 rounded-full text-white text-sm flex items-center gap-2">
                                        🔇 마이크 꺼짐
                                    </div>
                                )}
                                {isScreenSharing && (
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-green-600 rounded-full text-white text-sm flex items-center gap-2">
                                        🖥️ 화면 공유 중
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-center gap-4 mt-6">
                        <button
                            onClick={toggleMute}
                            className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-colors ${isMuted ? 'bg-red-600 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                                }`}
                            title={isMuted ? '마이크 켜기' : '마이크 끄기'}
                        >
                            {isMuted ? '🔇' : '🎤'}
                        </button>

                        <button
                            onClick={toggleCamera}
                            className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-colors ${!isCameraOn ? 'bg-red-600 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                                }`}
                            title={isCameraOn ? '카메라 끄기' : '카메라 켜기'}
                        >
                            {isCameraOn ? '📹' : '📷'}
                        </button>

                        <button
                            onClick={handleClose}
                            className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center text-2xl hover:bg-red-700 transition-colors"
                            title="통화 종료"
                        >
                            📞
                        </button>

                        <button
                            onClick={toggleScreenShare}
                            className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-colors ${isScreenSharing ? 'bg-green-600 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                                }`}
                            title={isScreenSharing ? '화면 공유 중지' : '화면 공유'}
                        >
                            🖥️
                        </button>

                        <button
                            onClick={() => setIsChatOpen(!isChatOpen)}
                            className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-colors ${isChatOpen ? 'bg-blue-600 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                                }`}
                            title="채팅"
                        >
                            💬
                        </button>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-slate-500 text-sm mt-4">
                        통화 중 문제가 발생하면 '통화 종료' 버튼을 눌러주세요
                    </p>
                </div>

                {/* Chat Panel */}
                {isChatOpen && (
                    <div className="w-80 bg-slate-800 rounded-2xl flex flex-col overflow-hidden">
                        {/* Chat Header */}
                        <div className="p-4 border-b border-slate-700">
                            <h3 className="text-white font-semibold">💬 채팅</h3>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-96">
                            {chatMessages.map(msg => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[80%] px-3 py-2 rounded-xl ${msg.sender === 'me'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-700 text-white'
                                            }`}
                                    >
                                        <p className="text-sm">{msg.text}</p>
                                        <p className="text-xs opacity-60 mt-1">{msg.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Chat Input */}
                        <div className="p-4 border-t border-slate-700">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                                    placeholder="메시지 입력..."
                                    className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg border-none focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                                <button
                                    onClick={sendMessage}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    ➤
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
