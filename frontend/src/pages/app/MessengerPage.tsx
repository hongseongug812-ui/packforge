import { useEffect, useRef, useState } from 'react';
import { Send, Search, Users, User, MessageCircle, Check, CheckCheck, Circle, ArrowLeft } from 'lucide-react';
import UnifiedLayout from '../../components/layout/UnifiedLayout';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

export default function MessengerPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const {
        rooms, messages, activeRoomId, connectionStatus,
        connect, setActiveRoom, sendMessage, typingUsers
    } = useChatStore();

    const [inputValue, setInputValue] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Connect on mount
    useEffect(() => {
        if (user?.email) {
            connect(user.email);
        }
    }, [user?.email]);

    // Auto scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeRoomId]);

    const activeRoom = rooms.find(r => r.id === activeRoomId);
    const activeMessages = activeRoomId ? messages[activeRoomId] || [] : [];
    const filteredRooms = rooms.filter(r =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSend = () => {
        if (inputValue.trim()) {
            sendMessage(inputValue);
            setInputValue('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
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

    // Mobile: show room list or chat
    const showChat = activeRoomId !== null;

    return (
        <UnifiedLayout title="메신저" subtitle="실시간 채팅">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden h-[calc(100vh-180px)] flex">
                {/* Room List - Hidden on mobile when chat is open */}
                <div className={`${showChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-slate-200`}>
                    {/* Search */}
                    <div className="p-4 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="채팅방 검색..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Connection Status */}
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-2 text-xs">
                        <Circle className={`w-2 h-2 ${connectionStatus === 'connected' ? 'fill-green-500 text-green-500' :
                                connectionStatus === 'connecting' ? 'fill-yellow-500 text-yellow-500' :
                                    'fill-red-500 text-red-500'
                            }`} />
                        <span className="text-slate-500">
                            {connectionStatus === 'connected' ? '연결됨' :
                                connectionStatus === 'connecting' ? '연결 중...' : '연결 끊김'}
                        </span>
                    </div>

                    {/* Room List */}
                    <div className="flex-1 overflow-y-auto">
                        {filteredRooms.map(room => (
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
                                    {room.lastMessage && (
                                        <p className="text-sm text-slate-500 truncate">{room.lastMessage.content}</p>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chat Area */}
                <div className={`${!showChat ? 'hidden md:flex' : 'flex'} flex-col flex-1`}>
                    {activeRoom ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-slate-100 flex items-center gap-3">
                                <button
                                    onClick={() => setActiveRoom(null)}
                                    className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
                                >
                                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                                </button>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${activeRoom.type === 'group' ? 'bg-gradient-to-br from-blue-500 to-purple-500' : ''
                                    }`} style={activeRoom.type === 'direct' ? { backgroundColor: primaryColor } : {}}>
                                    {activeRoom.type === 'group' ? <Users className="w-4 h-4" /> : activeRoom.name[0]}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-800">{activeRoom.name}</p>
                                    <p className="text-xs text-slate-500">
                                        {activeRoom.type === 'group'
                                            ? `${activeRoom.participants.length}명 참여`
                                            : '온라인'
                                        }
                                    </p>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                                {activeMessages.map((msg, index) => {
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
                                                    {!isMe && (
                                                        <p className="text-xs text-slate-500 mb-1 ml-1">{msg.senderName}</p>
                                                    )}
                                                    <div className={`px-4 py-2.5 rounded-2xl ${isMe
                                                            ? 'text-white rounded-br-md'
                                                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'
                                                        }`} style={isMe ? { backgroundColor: primaryColor } : {}}>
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
                                })}

                                {/* Typing Indicator */}
                                {typingUsers[activeRoom.id]?.length > 0 && (
                                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                                        <div className="flex gap-1">
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                        <span>입력 중...</span>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="p-4 border-t border-slate-100 bg-white">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={e => setInputValue(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="메시지를 입력하세요..."
                                        className="flex-1 px-4 py-3 bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={!inputValue.trim()}
                                        className="p-3 rounded-xl text-white disabled:opacity-50 transition-all"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-center">
                            <div>
                                <MessageCircle className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                                <p className="text-slate-500">채팅방을 선택하세요</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </UnifiedLayout>
    );
}
