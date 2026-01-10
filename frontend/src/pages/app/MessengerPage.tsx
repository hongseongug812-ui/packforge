import { useEffect, useRef, useState } from 'react';
import {
    Send, Search, Users, MessageCircle, Check, CheckCheck, Circle, ArrowLeft,
    Plus, X, Image, Paperclip, Smile, MoreVertical, Phone, Video, UserPlus
} from 'lucide-react';
import UnifiedLayout from '../../components/layout/UnifiedLayout';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';
import { useAppStore } from '../../store/useAppStore';

export default function MessengerPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const { workers, fetchWorkers } = useAppStore();
    const {
        rooms, messages, activeRoomId, connectionStatus, typingUsers, onlineUsers,
        connect, disconnect, setActiveRoom, sendMessage, markAsRead, createRoom,
        sendTyping, setSearchQuery, getFilteredRooms
    } = useChatStore();

    const [inputValue, setInputValue] = useState('');
    const [searchValue, setSearchValue] = useState('');
    const [showNewRoomModal, setShowNewRoomModal] = useState(false);
    const [newRoomName, setNewRoomName] = useState('');
    const [newRoomType, setNewRoomType] = useState<'direct' | 'group'>('group');
    const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Connect on mount
    useEffect(() => {
        if (user?.email) {
            connect({ id: user.email, name: user.name, email: user.email });
            fetchWorkers();
        }
        return () => disconnect();
    }, [user?.email]);

    // Auto scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeRoomId]);

    // Update search
    useEffect(() => {
        setSearchQuery(searchValue);
    }, [searchValue]);

    const activeRoom = rooms.find(r => r.id === activeRoomId);
    const activeMessages = activeRoomId ? messages[activeRoomId] || [] : [];
    const filteredRooms = getFilteredRooms();
    const roomTypingUsers = activeRoomId ? typingUsers[activeRoomId] || [] : [];

    const handleSend = () => {
        if (inputValue.trim()) {
            sendMessage(inputValue);
            setInputValue('');
            handleStopTyping();
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);

        // Typing indicator
        if (!isTyping) {
            setIsTyping(true);
            sendTyping(true);
        }

        // Reset typing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
            handleStopTyping();
        }, 2000);
    };

    const handleStopTyping = () => {
        if (isTyping) {
            setIsTyping(false);
            sendTyping(false);
        }
    };

    const handleCreateRoom = () => {
        if (newRoomName.trim()) {
            createRoom(newRoomName, newRoomType, selectedParticipants);
            setShowNewRoomModal(false);
            setNewRoomName('');
            setSelectedParticipants([]);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // For demo, just send file name as message
            sendMessage(`📎 ${file.name}`, 'file');
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (timestamp: string) => {
        const date = new Date(timestamp);
        const today = new Date();
        if (date.toDateString() === today.toDateString()) return '오늘';
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) return '어제';
        return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
    };

    const isUserOnline = (participantId: string) => {
        return onlineUsers.some(u => u.id === participantId && u.online);
    };

    // Emoji shortcuts
    const quickEmojis = ['👍', '❤️', '😊', '🎉', '👏', '🙏'];

    // Mobile: show room list or chat
    const showChat = activeRoomId !== null;

    return (
        <UnifiedLayout title="메신저" subtitle="실시간 채팅">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden h-[calc(100vh-180px)] flex">
                {/* Room List */}
                <div className={`${showChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-slate-200`}>
                    {/* Header */}
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="font-bold text-slate-800">채팅</h2>
                        <button
                            onClick={() => setShowNewRoomModal(true)}
                            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                            style={{ color: primaryColor }}
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Search */}
                    <div className="p-3 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="채팅방 또는 메시지 검색..."
                                value={searchValue}
                                onChange={e => setSearchValue(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Connection Status */}
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-2 text-xs">
                        <Circle className={`w-2 h-2 ${connectionStatus === 'connected' ? 'fill-green-500 text-green-500' :
                                connectionStatus === 'connecting' ? 'fill-yellow-500 text-yellow-500 animate-pulse' :
                                    'fill-red-500 text-red-500'
                            }`} />
                        <span className="text-slate-500">
                            {connectionStatus === 'connected' ? `연결됨 · ${onlineUsers.length}명 온라인` :
                                connectionStatus === 'connecting' ? '연결 중...' : '연결 끊김'}
                        </span>
                    </div>

                    {/* Room List */}
                    <div className="flex-1 overflow-y-auto">
                        {filteredRooms.length === 0 ? (
                            <div className="p-8 text-center">
                                <MessageCircle className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                                <p className="text-slate-500 text-sm">채팅방이 없습니다</p>
                            </div>
                        ) : (
                            filteredRooms.map(room => (
                                <button
                                    key={room.id}
                                    onClick={() => setActiveRoom(room.id)}
                                    className={`w-full p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors text-left ${activeRoomId === room.id ? 'bg-blue-50' : ''
                                        }`}
                                >
                                    <div className="relative">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${room.type === 'group' ? 'bg-gradient-to-br from-blue-500 to-purple-500' : ''
                                            }`} style={room.type === 'direct' ? { backgroundColor: primaryColor } : {}}>
                                            {room.type === 'group' ? <Users className="w-5 h-5" /> : room.name[0]}
                                        </div>
                                        {room.type === 'direct' && room.participants[0] && isUserOnline(room.participants[0].id) && (
                                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                                        )}
                                        {room.unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                                {room.unreadCount}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="font-semibold text-slate-800 truncate">{room.name}</p>
                                            {room.lastMessage && (
                                                <span className="text-xs text-slate-400">{formatDate(room.lastMessage.timestamp)}</span>
                                            )}
                                        </div>
                                        {room.lastMessage ? (
                                            <p className="text-sm text-slate-500 truncate">{room.lastMessage.content}</p>
                                        ) : (
                                            <p className="text-sm text-slate-400 italic">새 채팅방</p>
                                        )}
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className={`${!showChat ? 'hidden md:flex' : 'flex'} flex-col flex-1`}>
                    {activeRoom ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setActiveRoom(null)}
                                        className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
                                    >
                                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                                    </button>
                                    <div className="relative">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${activeRoom.type === 'group' ? 'bg-gradient-to-br from-blue-500 to-purple-500' : ''
                                            }`} style={activeRoom.type === 'direct' ? { backgroundColor: primaryColor } : {}}>
                                            {activeRoom.type === 'group' ? <Users className="w-4 h-4" /> : activeRoom.name[0]}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-800">{activeRoom.name}</p>
                                        <p className="text-xs text-slate-500">
                                            {roomTypingUsers.length > 0
                                                ? `${roomTypingUsers.map(u => u.name).join(', ')} 입력 중...`
                                                : activeRoom.type === 'group'
                                                    ? `${activeRoom.participants?.length || 0}명 참여`
                                                    : isUserOnline(activeRoom.participants?.[0]?.id || '') ? '온라인' : '오프라인'
                                            }
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                        <Phone className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                        <Video className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                        <MoreVertical className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                                {activeMessages.length === 0 ? (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="text-center">
                                            <MessageCircle className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                                            <p className="text-slate-500">첫 메시지를 보내보세요!</p>
                                        </div>
                                    </div>
                                ) : (
                                    activeMessages.map((msg, index) => {
                                        const isMe = msg.senderId === user?.email;
                                        const showDate = index === 0 ||
                                            formatDate(msg.timestamp) !== formatDate(activeMessages[index - 1].timestamp);

                                        return (
                                            <div key={msg.id}>
                                                {showDate && (
                                                    <div className="text-center my-4">
                                                        <span className="px-3 py-1 bg-slate-200 rounded-full text-xs text-slate-600">
                                                            {formatDate(msg.timestamp)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[70%] ${isMe ? 'order-2' : ''}`}>
                                                        {!isMe && activeRoom.type === 'group' && (
                                                            <p className="text-xs text-slate-500 mb-1 ml-1">{msg.senderName}</p>
                                                        )}
                                                        <div className={`px-4 py-2.5 rounded-2xl ${isMe
                                                                ? 'text-white rounded-br-md'
                                                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'
                                                            }`} style={isMe ? { backgroundColor: primaryColor } : {}}>
                                                            {msg.type === 'image' && msg.fileUrl ? (
                                                                <img src={msg.fileUrl} alt="" className="max-w-full rounded-lg mb-2" />
                                                            ) : null}
                                                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                                        </div>
                                                        <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : ''}`}>
                                                            <span className="text-xs text-slate-400">{formatTime(msg.timestamp)}</span>
                                                            {isMe && (
                                                                msg.read
                                                                    ? <CheckCheck className="w-3 h-3 text-blue-500" />
                                                                    : <Check className="w-3 h-3 text-slate-400" />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}

                                {/* Typing Indicator */}
                                {roomTypingUsers.length > 0 && (
                                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                                        <div className="flex gap-1 bg-white border border-slate-200 px-4 py-2 rounded-2xl rounded-bl-md">
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Quick Emoji Bar */}
                            {showEmojiPicker && (
                                <div className="px-4 py-2 border-t border-slate-100 bg-white flex items-center gap-2">
                                    {quickEmojis.map(emoji => (
                                        <button
                                            key={emoji}
                                            onClick={() => {
                                                setInputValue(prev => prev + emoji);
                                                setShowEmojiPicker(false);
                                            }}
                                            className="text-2xl hover:scale-125 transition-transform"
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Input */}
                            <div className="p-4 border-t border-slate-100 bg-white">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileUpload}
                                        className="hidden"
                                        accept="image/*,.pdf,.doc,.docx"
                                    />
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                                    >
                                        <Paperclip className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                                    >
                                        <Smile className="w-5 h-5" />
                                    </button>
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={handleInputChange}
                                        onKeyPress={handleKeyPress}
                                        onBlur={handleStopTyping}
                                        placeholder="메시지를 입력하세요..."
                                        className="flex-1 px-4 py-3 bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={!inputValue.trim()}
                                        className="p-3 rounded-xl text-white disabled:opacity-50 transition-all hover:scale-105"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center bg-slate-50">
                            <div className="text-center">
                                <MessageCircle className="w-20 h-20 text-slate-200 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-slate-700 mb-2">채팅방을 선택하세요</h3>
                                <p className="text-slate-500 mb-4">또는 새 채팅을 시작하세요</p>
                                <button
                                    onClick={() => setShowNewRoomModal(true)}
                                    className="px-6 py-3 rounded-xl text-white font-medium inline-flex items-center gap-2"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    <Plus className="w-5 h-5" />
                                    새 채팅방 만들기
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* New Room Modal */}
            {showNewRoomModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-lg text-slate-800">새 채팅방</h3>
                            <button onClick={() => setShowNewRoomModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            {/* Room Type */}
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">채팅방 유형</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setNewRoomType('direct')}
                                        className={`flex-1 py-3 rounded-xl font-medium text-sm transition-colors ${newRoomType === 'direct' ? 'text-white' : 'bg-slate-100 text-slate-600'
                                            }`}
                                        style={newRoomType === 'direct' ? { backgroundColor: primaryColor } : {}}
                                    >
                                        1:1 채팅
                                    </button>
                                    <button
                                        onClick={() => setNewRoomType('group')}
                                        className={`flex-1 py-3 rounded-xl font-medium text-sm transition-colors ${newRoomType === 'group' ? 'text-white' : 'bg-slate-100 text-slate-600'
                                            }`}
                                        style={newRoomType === 'group' ? { backgroundColor: primaryColor } : {}}
                                    >
                                        그룹 채팅
                                    </button>
                                </div>
                            </div>

                            {/* Room Name */}
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">채팅방 이름</label>
                                <input
                                    type="text"
                                    value={newRoomName}
                                    onChange={e => setNewRoomName(e.target.value)}
                                    placeholder="채팅방 이름 입력"
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Participants */}
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">참여자 선택</label>
                                <div className="max-h-40 overflow-y-auto space-y-2 border border-slate-200 rounded-xl p-2">
                                    {workers.map(worker => (
                                        <button
                                            key={worker.id}
                                            onClick={() => {
                                                setSelectedParticipants(prev =>
                                                    prev.includes(worker.id)
                                                        ? prev.filter(id => id !== worker.id)
                                                        : [...prev, worker.id]
                                                );
                                            }}
                                            className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors ${selectedParticipants.includes(worker.id) ? 'bg-blue-50' : 'hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                                                style={{ backgroundColor: worker.color || primaryColor }}>
                                                {worker.name[0]}
                                            </div>
                                            <span className="flex-1 text-sm font-medium text-slate-700">{worker.name}</span>
                                            {selectedParticipants.includes(worker.id) && (
                                                <Check className="w-4 h-4" style={{ color: primaryColor }} />
                                            )}
                                        </button>
                                    ))}
                                    {workers.length === 0 && (
                                        <p className="text-sm text-slate-500 text-center py-4">직원 정보를 불러오는 중...</p>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-100 flex gap-3">
                            <button onClick={() => setShowNewRoomModal(false)} className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600">
                                취소
                            </button>
                            <button
                                onClick={handleCreateRoom}
                                disabled={!newRoomName.trim()}
                                className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50"
                                style={{ backgroundColor: primaryColor }}
                            >
                                만들기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </UnifiedLayout>
    );
}
