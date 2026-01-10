import { useEffect, useRef, useState } from 'react';
import {
    Send, Search, Users, MessageCircle, Check, CheckCheck, Circle, ArrowLeft,
    Plus, X, Paperclip, Smile, MoreVertical, Reply, Edit2, Trash2, Pin,
    AtSign, PinOff, CornerUpLeft, Phone, PhoneOff, PenTool, Volume2, ChevronDown
} from 'lucide-react';
import UnifiedLayout from '../../components/layout/UnifiedLayout';
import VoiceChat from '../../components/chat/VoiceChat';
import VoiceChannel from '../../components/chat/VoiceChannel';
import Whiteboard from '../../components/chat/Whiteboard';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';
import { useAppStore } from '../../store/useAppStore';
import { chatService } from '../../services/chatService';

const QUICK_REACTIONS = ['👍', '❤️', '😊', '😂', '😮', '😢', '🎉', '🔥'];

export default function MessengerPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const { workers, fetchWorkers } = useAppStore();
    const {
        rooms, messages, activeRoomId, connectionStatus, typingUsers, onlineUsers,
        connect, disconnect, setActiveRoom, sendMessage, createRoom,
        sendTyping, setSearchQuery, getFilteredRooms, replyingTo, editingMessage,
        addReaction, removeReaction, setReplyingTo, setEditingMessage,
        editMessage, deleteMessage, pinMessage, unpinMessage, mentionNotifications,
        clearMentionNotification
    } = useChatStore();

    const [inputValue, setInputValue] = useState('');
    const [searchValue, setSearchValue] = useState('');
    const [showNewRoomModal, setShowNewRoomModal] = useState(false);
    const [newRoomName, setNewRoomName] = useState('');
    const [newRoomType, setNewRoomType] = useState<'direct' | 'group'>('group');
    const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
    const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);
    const [showMessageMenu, setShowMessageMenu] = useState<string | null>(null);
    const [isTyping, setIsTyping] = useState(false);
    const [showVoicePanel, setShowVoicePanel] = useState(false);
    const [showWhiteboard, setShowWhiteboard] = useState(false);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);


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

    // Focus input when editing
    useEffect(() => {
        if (editingMessage) {
            setInputValue(editingMessage.content);
            inputRef.current?.focus();
        }
    }, [editingMessage]);

    const activeRoom = rooms.find(r => r.id === activeRoomId);
    const activeMessages = activeRoomId ? messages[activeRoomId] || [] : [];
    const filteredRooms = getFilteredRooms();
    const roomTypingUsers = activeRoomId ? typingUsers[activeRoomId] || [] : [];
    const pinnedMessages = activeMessages.filter(m => m.pinned);

    const handleSend = () => {
        if (!inputValue.trim()) return;

        if (editingMessage) {
            editMessage(editingMessage.id, inputValue);
        } else {
            sendMessage(inputValue);
        }

        setInputValue('');
        handleStopTyping();
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
        if (e.key === 'Escape') {
            setReplyingTo(null);
            setEditingMessage(null);
            setInputValue('');
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
        if (!isTyping) {
            setIsTyping(true);
            sendTyping(true);
        }
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => handleStopTyping(), 2000);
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
        if (file) sendMessage(`📎 ${file.name}`, 'file');
    };

    const handleReaction = (messageId: string, emoji: string) => {
        const message = activeMessages.find(m => m.id === messageId);
        const existingReaction = message?.reactions?.find(r => r.emoji === emoji);
        if (existingReaction?.users.includes(user?.email || '')) {
            removeReaction(messageId, emoji);
        } else {
            addReaction(messageId, emoji);
        }
        setShowReactionPicker(null);
    };

    const handleMention = (name: string) => {
        setInputValue(prev => prev + `@${name} `);
        inputRef.current?.focus();
    };

    const formatTime = (timestamp: string) => {
        return new Date(timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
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

    const isUserOnline = (participantId: string) => onlineUsers.some(u => u.id === participantId && u.online);
    const showChat = activeRoomId !== null;

    // Render formatted content with mentions
    const renderContent = (content: string) => {
        const parts = content.split(/(@\w+)/g);
        return parts.map((part, i) => {
            if (part.startsWith('@')) {
                return <span key={i} className="text-blue-400 font-medium cursor-pointer hover:underline">{part}</span>;
            }
            return part;
        });
    };

    return (
        <UnifiedLayout title="메신저" subtitle="실시간 채팅">
            {/* Mention Notifications */}
            {mentionNotifications.length > 0 && (
                <div className="fixed top-4 right-4 z-50 space-y-2">
                    {mentionNotifications.map((notif, index) => (
                        <div key={index} className="bg-blue-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-slide-in">
                            <AtSign className="w-5 h-5" />
                            <div className="flex-1">
                                <p className="font-medium">@{notif.mentionedBy}님이 언급함</p>
                                <p className="text-sm opacity-90 truncate">{notif.message.content}</p>
                            </div>
                            <button onClick={() => clearMentionNotification(index)} className="p-1 hover:bg-white/20 rounded">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden h-[calc(100vh-180px)] flex">
                {/* Room List */}
                <div className={`${showChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-slate-200`}>
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="font-bold text-slate-800">채팅</h2>
                        <button onClick={() => setShowNewRoomModal(true)} className="p-2 rounded-lg hover:bg-slate-100" style={{ color: primaryColor }}>
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-3 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input type="text" placeholder="검색..." value={searchValue} onChange={e => setSearchValue(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>

                    <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-2 text-xs">
                        <Circle className={`w-2 h-2 ${connectionStatus === 'connected' ? 'fill-green-500 text-green-500' : connectionStatus === 'connecting' ? 'fill-yellow-500 text-yellow-500 animate-pulse' : 'fill-red-500 text-red-500'}`} />
                        <span className="text-slate-500">{connectionStatus === 'connected' ? `${onlineUsers.length}명 온라인` : connectionStatus === 'connecting' ? '연결 중...' : '연결 끊김'}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {filteredRooms.map(room => (
                            <button key={room.id} onClick={() => setActiveRoom(room.id)}
                                className={`w-full p-4 flex items-center gap-3 hover:bg-slate-50 text-left ${activeRoomId === room.id ? 'bg-blue-50' : ''}`}>
                                <div className="relative">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${room.type === 'group' ? 'bg-gradient-to-br from-blue-500 to-purple-500' : ''}`}
                                        style={room.type === 'direct' ? { backgroundColor: primaryColor } : {}}>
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
                                        {room.lastMessage && <span className="text-xs text-slate-400">{formatDate(room.lastMessage.timestamp)}</span>}
                                    </div>
                                    {room.lastMessage ? <p className="text-sm text-slate-500 truncate">{room.lastMessage.content}</p> : <p className="text-sm text-slate-400 italic">새 채팅방</p>}
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Voice Channels Section - Discord Style */}
                    <div className="border-t border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100">
                        <div className="px-3 py-2 flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                            <ChevronDown className="w-3 h-3" />
                            음성 채널
                        </div>
                        <div className="pb-2">
                            {filteredRooms.slice(0, 2).map(room => (
                                <div key={`voice-${room.id}`} className="px-2">
                                    <VoiceChannel
                                        roomId={room.id}
                                        roomName={`🔊 ${room.name}`}
                                        socket={chatService.getSocket()}
                                        userId={user?.email || ''}
                                        userName={user?.name || ''}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Chat Area */}
                <div className={`${!showChat ? 'hidden md:flex' : 'flex'} flex-col flex-1`}>
                    {activeRoom ? (
                        <>
                            {/* Header */}
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setActiveRoom(null)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg">
                                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                                    </button>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${activeRoom.type === 'group' ? 'bg-gradient-to-br from-blue-500 to-purple-500' : ''}`}
                                        style={activeRoom.type === 'direct' ? { backgroundColor: primaryColor } : {}}>
                                        {activeRoom.type === 'group' ? <Users className="w-4 h-4" /> : activeRoom.name[0]}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-800">{activeRoom.name}</p>
                                        <p className="text-xs text-slate-500">
                                            {roomTypingUsers.length > 0 ? `${roomTypingUsers.map(u => u.name).join(', ')} 입력 중...` : `${activeRoom.participants?.length || 0}명`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {pinnedMessages.length > 0 && (
                                        <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full flex items-center gap-1">
                                            <Pin className="w-3 h-3" /> {pinnedMessages.length}
                                        </span>
                                    )}
                                    <button
                                        onClick={() => setShowVoicePanel(!showVoicePanel)}
                                        className={`p-2 rounded-lg transition-colors ${showVoicePanel ? 'bg-green-100 text-green-600' : 'hover:bg-slate-100 text-slate-500'}`}
                                        title="음성 통화"
                                    >
                                        {showVoicePanel ? <PhoneOff className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                                    </button>
                                    <button
                                        onClick={() => setShowWhiteboard(true)}
                                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                                        title="협업 그림판"
                                    >
                                        <PenTool className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Voice Chat Panel */}
                            {showVoicePanel && activeRoom && (
                                <div className="p-4 border-b border-slate-200">
                                    <VoiceChat
                                        roomId={activeRoom.id}
                                        roomName={activeRoom.name}
                                        socket={chatService.getSocket()}
                                        userId={user?.email || ''}
                                        onClose={() => setShowVoicePanel(false)}
                                    />
                                </div>
                            )}

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50" onClick={() => { setShowReactionPicker(null); setShowMessageMenu(null); }}>
                                {activeMessages.filter(m => !m.deleted || m.deleted).map((msg, index) => {
                                    const isMe = msg.senderId === user?.email;
                                    const showDate = index === 0 || formatDate(msg.timestamp) !== formatDate(activeMessages[index - 1].timestamp);
                                    const isHovered = hoveredMessageId === msg.id;

                                    return (
                                        <div key={msg.id}>
                                            {showDate && (
                                                <div className="text-center my-4">
                                                    <span className="px-3 py-1 bg-slate-200 rounded-full text-xs text-slate-600">{formatDate(msg.timestamp)}</span>
                                                </div>
                                            )}
                                            <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}
                                                onMouseEnter={() => setHoveredMessageId(msg.id)}
                                                onMouseLeave={() => setHoveredMessageId(null)}>

                                                {/* Message Actions - Left side for my messages */}
                                                {isMe && isHovered && !msg.deleted && (
                                                    <div className="flex items-center gap-1 mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={(e) => { e.stopPropagation(); setShowReactionPicker(msg.id); }} className="p-1.5 bg-white rounded-lg shadow hover:bg-slate-100" title="반응">
                                                            <Smile className="w-4 h-4 text-slate-500" />
                                                        </button>
                                                        <button onClick={() => setReplyingTo(msg)} className="p-1.5 bg-white rounded-lg shadow hover:bg-slate-100" title="답장">
                                                            <Reply className="w-4 h-4 text-slate-500" />
                                                        </button>
                                                        <button onClick={(e) => { e.stopPropagation(); setShowMessageMenu(msg.id); }} className="p-1.5 bg-white rounded-lg shadow hover:bg-slate-100">
                                                            <MoreVertical className="w-4 h-4 text-slate-500" />
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="max-w-[70%] relative">
                                                    {/* Reply preview */}
                                                    {msg.replyTo && (
                                                        <div className={`mb-1 px-3 py-1.5 rounded-lg text-xs ${isMe ? 'bg-white/50' : 'bg-slate-200'} border-l-2`} style={{ borderColor: primaryColor }}>
                                                            <p className="font-medium text-slate-600">{msg.replyTo.senderName}</p>
                                                            <p className="text-slate-500 truncate">{msg.replyTo.content}</p>
                                                        </div>
                                                    )}

                                                    {!isMe && activeRoom.type === 'group' && (
                                                        <p className="text-xs text-slate-500 mb-1 ml-1">{msg.senderName}</p>
                                                    )}

                                                    <div className={`px-4 py-2.5 rounded-2xl ${msg.deleted ? 'bg-slate-200 text-slate-400 italic' : isMe ? 'text-white rounded-br-md' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'}`}
                                                        style={!msg.deleted && isMe ? { backgroundColor: primaryColor } : {}}>
                                                        {msg.pinned && <Pin className="w-3 h-3 inline text-amber-500 mr-1" />}
                                                        <span className="text-sm whitespace-pre-wrap">{renderContent(msg.content)}</span>
                                                        {msg.edited && <span className="text-xs opacity-60 ml-1">(수정됨)</span>}
                                                    </div>

                                                    {/* Reactions */}
                                                    {msg.reactions && msg.reactions.length > 0 && (
                                                        <div className="flex flex-wrap gap-1 mt-1">
                                                            {msg.reactions.map(reaction => (
                                                                <button key={reaction.emoji} onClick={() => handleReaction(msg.id, reaction.emoji)}
                                                                    className={`px-2 py-0.5 rounded-full text-sm flex items-center gap-1 transition-colors ${reaction.users.includes(user?.email || '') ? 'bg-blue-100 border border-blue-300' : 'bg-slate-100 hover:bg-slate-200'}`}>
                                                                    {reaction.emoji} <span className="text-xs text-slate-600">{reaction.users.length}</span>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}

                                                    <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : ''}`}>
                                                        <span className="text-xs text-slate-400">{formatTime(msg.timestamp)}</span>
                                                        {isMe && !msg.deleted && (msg.read ? <CheckCheck className="w-3 h-3 text-blue-500" /> : <Check className="w-3 h-3 text-slate-400" />)}
                                                    </div>

                                                    {/* Reaction Picker */}
                                                    {showReactionPicker === msg.id && (
                                                        <div className="absolute bottom-full mb-2 left-0 bg-white rounded-xl shadow-lg border border-slate-200 p-2 flex gap-1 z-10" onClick={e => e.stopPropagation()}>
                                                            {QUICK_REACTIONS.map(emoji => (
                                                                <button key={emoji} onClick={() => handleReaction(msg.id, emoji)} className="text-xl hover:scale-125 transition-transform p-1">
                                                                    {emoji}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Message Menu */}
                                                    {showMessageMenu === msg.id && isMe && (
                                                        <div className="absolute top-0 right-full mr-2 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-10 min-w-[140px]" onClick={e => e.stopPropagation()}>
                                                            <button onClick={() => { setEditingMessage(msg); setShowMessageMenu(null); }} className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 flex items-center gap-2">
                                                                <Edit2 className="w-4 h-4" /> 수정
                                                            </button>
                                                            <button onClick={() => { msg.pinned ? unpinMessage(msg.id) : pinMessage(msg.id); setShowMessageMenu(null); }} className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 flex items-center gap-2">
                                                                {msg.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />} {msg.pinned ? '고정 해제' : '고정'}
                                                            </button>
                                                            <button onClick={() => { deleteMessage(msg.id); setShowMessageMenu(null); }} className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-2">
                                                                <Trash2 className="w-4 h-4" /> 삭제
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Message Actions - Right side for other's messages */}
                                                {!isMe && isHovered && !msg.deleted && (
                                                    <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={(e) => { e.stopPropagation(); setShowReactionPicker(msg.id); }} className="p-1.5 bg-white rounded-lg shadow hover:bg-slate-100" title="반응">
                                                            <Smile className="w-4 h-4 text-slate-500" />
                                                        </button>
                                                        <button onClick={() => setReplyingTo(msg)} className="p-1.5 bg-white rounded-lg shadow hover:bg-slate-100" title="답장">
                                                            <Reply className="w-4 h-4 text-slate-500" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}

                                {roomTypingUsers.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl rounded-bl-md flex gap-1">
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Reply/Edit Preview */}
                            {(replyingTo || editingMessage) && (
                                <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {replyingTo && <CornerUpLeft className="w-4 h-4 text-slate-500" />}
                                        {editingMessage && <Edit2 className="w-4 h-4 text-slate-500" />}
                                        <div>
                                            <p className="text-xs text-slate-500">{replyingTo ? `${replyingTo.senderName}에게 답장` : '메시지 수정 중'}</p>
                                            <p className="text-sm text-slate-700 truncate max-w-[200px]">{replyingTo?.content || editingMessage?.content}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => { setReplyingTo(null); setEditingMessage(null); setInputValue(''); }} className="p-1 hover:bg-slate-200 rounded">
                                        <X className="w-4 h-4 text-slate-500" />
                                    </button>
                                </div>
                            )}

                            {/* Emoji Quick Bar */}
                            {showEmojiPicker && (
                                <div className="px-4 py-2 border-t border-slate-100 bg-white flex items-center gap-2">
                                    {QUICK_REACTIONS.map(emoji => (
                                        <button key={emoji} onClick={() => { setInputValue(prev => prev + emoji); setShowEmojiPicker(false); }} className="text-2xl hover:scale-125 transition-transform">
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Input */}
                            <div className="p-4 border-t border-slate-100 bg-white">
                                <div className="flex items-center gap-2">
                                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*,.pdf,.doc,.docx" />
                                    <button onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                        <Paperclip className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                        <Smile className="w-5 h-5" />
                                    </button>
                                    <input ref={inputRef} type="text" value={inputValue} onChange={handleInputChange} onKeyDown={handleKeyPress} onBlur={handleStopTyping}
                                        placeholder={editingMessage ? "메시지 수정..." : replyingTo ? "답장..." : "메시지를 입력하세요... (@로 멘션)"}
                                        className="flex-1 px-4 py-3 bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    <button onClick={handleSend} disabled={!inputValue.trim()} className="p-3 rounded-xl text-white disabled:opacity-50 transition-all hover:scale-105" style={{ backgroundColor: primaryColor }}>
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
                                <button onClick={() => setShowNewRoomModal(true)} className="px-6 py-3 rounded-xl text-white font-medium inline-flex items-center gap-2" style={{ backgroundColor: primaryColor }}>
                                    <Plus className="w-5 h-5" /> 새 채팅방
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
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">채팅방 유형</label>
                                <div className="flex gap-2">
                                    <button onClick={() => setNewRoomType('direct')} className={`flex-1 py-3 rounded-xl font-medium text-sm ${newRoomType === 'direct' ? 'text-white' : 'bg-slate-100 text-slate-600'}`} style={newRoomType === 'direct' ? { backgroundColor: primaryColor } : {}}>1:1 채팅</button>
                                    <button onClick={() => setNewRoomType('group')} className={`flex-1 py-3 rounded-xl font-medium text-sm ${newRoomType === 'group' ? 'text-white' : 'bg-slate-100 text-slate-600'}`} style={newRoomType === 'group' ? { backgroundColor: primaryColor } : {}}>그룹 채팅</button>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">채팅방 이름</label>
                                <input type="text" value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="채팅방 이름" className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">참여자</label>
                                <div className="max-h-40 overflow-y-auto space-y-2 border border-slate-200 rounded-xl p-2">
                                    {workers.map(worker => (
                                        <button key={worker.id} onClick={() => setSelectedParticipants(prev => prev.includes(worker.id) ? prev.filter(id => id !== worker.id) : [...prev, worker.id])}
                                            className={`w-full flex items-center gap-3 p-2 rounded-lg text-left ${selectedParticipants.includes(worker.id) ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: worker.color || primaryColor }}>{worker.name[0]}</div>
                                            <span className="flex-1 text-sm font-medium text-slate-700">{worker.name}</span>
                                            {selectedParticipants.includes(worker.id) && <Check className="w-4 h-4" style={{ color: primaryColor }} />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-100 flex gap-3">
                            <button onClick={() => setShowNewRoomModal(false)} className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600">취소</button>
                            <button onClick={handleCreateRoom} disabled={!newRoomName.trim()} className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50" style={{ backgroundColor: primaryColor }}>만들기</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Whiteboard Modal */}
            {showWhiteboard && activeRoom && (
                <Whiteboard
                    roomId={activeRoom.id}
                    socket={chatService.getSocket()}
                    userId={user?.email || ''}
                    userName={user?.name || ''}
                    onClose={() => setShowWhiteboard(false)}
                />
            )}

        </UnifiedLayout>
    );
}

