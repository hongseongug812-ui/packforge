import { create } from 'zustand';
import { chatService, type ChatMessage, type ChatRoom, type OnlineUser, type Reaction } from '../services/chatService';

interface ChatState {
    rooms: ChatRoom[];
    messages: Record<string, ChatMessage[]>;
    activeRoomId: string | null;
    connectionStatus: 'connecting' | 'connected' | 'disconnected';
    typingUsers: Record<string, { id: string; name: string }[]>;
    onlineUsers: OnlineUser[];
    searchQuery: string;
    replyingTo: ChatMessage | null;
    editingMessage: ChatMessage | null;
    pinnedMessages: ChatMessage[];
    showPinnedPanel: boolean;
    mentionNotifications: { roomId: string; message: ChatMessage; mentionedBy: string }[];

    // Actions
    connect: (userData: { id: string; name: string; email: string }) => void;
    disconnect: () => void;
    setActiveRoom: (roomId: string | null) => void;
    sendMessage: (content: string, type?: 'text' | 'image' | 'file', options?: { fileUrl?: string; fileName?: string }) => void;
    markAsRead: (roomId: string) => void;
    createRoom: (name: string, type: 'direct' | 'group', participants: string[]) => void;
    sendTyping: (isTyping: boolean) => void;
    setSearchQuery: (query: string) => void;
    getFilteredRooms: () => ChatRoom[];
    // Discord features
    addReaction: (messageId: string, emoji: string) => void;
    removeReaction: (messageId: string, emoji: string) => void;
    setReplyingTo: (message: ChatMessage | null) => void;
    setEditingMessage: (message: ChatMessage | null) => void;
    editMessage: (messageId: string, content: string) => void;
    deleteMessage: (messageId: string) => void;
    pinMessage: (messageId: string) => void;
    unpinMessage: (messageId: string) => void;
    togglePinnedPanel: () => void;
    clearMentionNotification: (index: number) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
    rooms: [],
    messages: {},
    activeRoomId: null,
    connectionStatus: 'disconnected',
    typingUsers: {},
    onlineUsers: [],
    searchQuery: '',
    replyingTo: null,
    editingMessage: null,
    pinnedMessages: [],
    showPinnedPanel: false,
    mentionNotifications: [],

    connect: (userData) => {
        chatService.connect(userData);

        chatService.onStatus((status) => {
            set({ connectionStatus: status });
            if (status === 'connected') {
                chatService.getRooms();
            }
        });

        chatService.onRooms((rooms) => {
            set((state) => {
                const existingRooms = new Map(state.rooms.map(r => [r.id, r]));
                rooms.forEach(room => {
                    existingRooms.set(room.id, {
                        ...existingRooms.get(room.id),
                        ...room,
                        unreadCount: existingRooms.get(room.id)?.unreadCount ?? 0,
                    });
                });
                return { rooms: Array.from(existingRooms.values()) };
            });
        });

        chatService.onMessage((message) => {
            set((state) => {
                const roomMessages = state.messages[message.roomId] || [];
                if (roomMessages.some(m => m.id === message.id)) return state;

                const isActiveRoom = state.activeRoomId === message.roomId;
                const isMyMessage = message.senderId === userData.id;

                const updatedRooms = state.rooms.map(room => {
                    if (room.id === message.roomId) {
                        return {
                            ...room,
                            lastMessage: message,
                            unreadCount: (isActiveRoom || isMyMessage) ? room.unreadCount : room.unreadCount + 1,
                        };
                    }
                    return room;
                });

                return {
                    messages: {
                        ...state.messages,
                        [message.roomId]: [...roomMessages, message],
                    },
                    rooms: updatedRooms,
                };
            });
        });

        chatService.onTyping((data) => {
            set((state) => {
                const current = state.typingUsers[data.roomId] || [];
                if (data.isTyping && !current.some(u => u.id === data.userId)) {
                    return { typingUsers: { ...state.typingUsers, [data.roomId]: [...current, { id: data.userId, name: data.userName }] } };
                } else if (!data.isTyping) {
                    return { typingUsers: { ...state.typingUsers, [data.roomId]: current.filter(u => u.id !== data.userId) } };
                }
                return state;
            });
        });

        chatService.onOnlineUsers((users) => set({ onlineUsers: users }));

        chatService.onUserStatus((data) => {
            set((state) => {
                const updatedUsers = state.onlineUsers.map(u =>
                    u.id === data.userId ? { ...u, online: data.online } : u
                );
                if (!state.onlineUsers.some(u => u.id === data.userId) && data.online) {
                    updatedUsers.push({ id: data.userId, name: data.name, email: '', online: true });
                }
                return { onlineUsers: updatedUsers };
            });
        });

        chatService.onMessagesRead((data) => {
            set((state) => {
                const roomMessages = state.messages[data.roomId];
                if (!roomMessages) return state;
                return {
                    messages: {
                        ...state.messages,
                        [data.roomId]: roomMessages.map(msg =>
                            data.messageIds.includes(msg.id) ? { ...msg, read: true } : msg
                        ),
                    },
                };
            });
        });

        // Discord feature handlers
        chatService.onReaction((data) => {
            set((state) => {
                const roomMessages = state.messages[data.roomId];
                if (!roomMessages) return state;
                return {
                    messages: {
                        ...state.messages,
                        [data.roomId]: roomMessages.map(msg =>
                            msg.id === data.messageId ? { ...msg, reactions: data.reactions } : msg
                        ),
                    },
                };
            });
        });

        chatService.onEdit((data) => {
            set((state) => {
                const roomMessages = state.messages[data.roomId];
                if (!roomMessages) return state;
                return {
                    messages: {
                        ...state.messages,
                        [data.roomId]: roomMessages.map(msg =>
                            msg.id === data.messageId ? { ...msg, content: data.content, edited: true, editedAt: data.editedAt } : msg
                        ),
                    },
                };
            });
        });

        chatService.onDelete((data) => {
            set((state) => {
                const roomMessages = state.messages[data.roomId];
                if (!roomMessages) return state;
                return {
                    messages: {
                        ...state.messages,
                        [data.roomId]: roomMessages.map(msg =>
                            msg.id === data.messageId ? { ...msg, deleted: true, content: '삭제된 메시지입니다' } : msg
                        ),
                    },
                };
            });
        });

        chatService.onPin((data) => {
            set((state) => {
                const roomMessages = state.messages[data.roomId];
                if (!roomMessages) return state;
                return {
                    messages: {
                        ...state.messages,
                        [data.roomId]: roomMessages.map(msg =>
                            msg.id === data.messageId ? { ...msg, pinned: data.pinned } : msg
                        ),
                    },
                };
            });
        });

        chatService.onMention((data) => {
            set((state) => ({
                mentionNotifications: [...state.mentionNotifications, data],
            }));
        });
    },

    disconnect: () => {
        chatService.disconnect();
        set({ connectionStatus: 'disconnected' });
    },

    setActiveRoom: (roomId) => {
        set({ activeRoomId: roomId, replyingTo: null, editingMessage: null });
        if (roomId) {
            chatService.getMessages(roomId);
            get().markAsRead(roomId);
        }
    },

    sendMessage: (content, type = 'text', options) => {
        const { activeRoomId, replyingTo } = get();
        if (!activeRoomId || !content.trim()) return;

        // Parse mentions (@username)
        const mentionRegex = /@(\w+)/g;
        const mentions: string[] = [];
        let match;
        while ((match = mentionRegex.exec(content)) !== null) {
            mentions.push(match[1]);
        }

        chatService.sendMessage(activeRoomId, content, type, {
            ...options,
            replyTo: replyingTo ? { id: replyingTo.id, senderName: replyingTo.senderName, content: replyingTo.content } : undefined,
            mentions,
        });

        set({ replyingTo: null });
    },

    markAsRead: (roomId) => {
        const messages = get().messages[roomId] || [];
        const unreadIds = messages.filter(m => !m.read).map(m => m.id);
        if (unreadIds.length > 0) {
            chatService.markAsRead(roomId, unreadIds);
        }
        set((state) => ({
            rooms: state.rooms.map(room => room.id === roomId ? { ...room, unreadCount: 0 } : room),
        }));
    },

    createRoom: (name, type, participants) => chatService.createRoom(name, type, participants),

    sendTyping: (isTyping) => {
        const { activeRoomId } = get();
        if (activeRoomId) chatService.sendTyping(activeRoomId, isTyping);
    },

    setSearchQuery: (query) => set({ searchQuery: query }),

    getFilteredRooms: () => {
        const { rooms, searchQuery } = get();
        if (!searchQuery.trim()) return rooms;
        const lowerQuery = searchQuery.toLowerCase();
        return rooms.filter(room =>
            room.name.toLowerCase().includes(lowerQuery) ||
            room.lastMessage?.content.toLowerCase().includes(lowerQuery)
        );
    },

    // Discord features
    addReaction: (messageId, emoji) => {
        const { activeRoomId } = get();
        if (activeRoomId) chatService.addReaction(activeRoomId, messageId, emoji);
    },

    removeReaction: (messageId, emoji) => {
        const { activeRoomId } = get();
        if (activeRoomId) chatService.removeReaction(activeRoomId, messageId, emoji);
    },

    setReplyingTo: (message) => set({ replyingTo: message, editingMessage: null }),

    setEditingMessage: (message) => set({ editingMessage: message, replyingTo: null }),

    editMessage: (messageId, content) => {
        const { activeRoomId } = get();
        if (activeRoomId) {
            chatService.editMessage(activeRoomId, messageId, content);
            set({ editingMessage: null });
        }
    },

    deleteMessage: (messageId) => {
        const { activeRoomId } = get();
        if (activeRoomId) chatService.deleteMessage(activeRoomId, messageId);
    },

    pinMessage: (messageId) => {
        const { activeRoomId } = get();
        if (activeRoomId) chatService.pinMessage(activeRoomId, messageId);
    },

    unpinMessage: (messageId) => {
        const { activeRoomId } = get();
        if (activeRoomId) chatService.unpinMessage(activeRoomId, messageId);
    },

    togglePinnedPanel: () => set((state) => ({ showPinnedPanel: !state.showPinnedPanel })),

    clearMentionNotification: (index) => set((state) => ({
        mentionNotifications: state.mentionNotifications.filter((_, i) => i !== index),
    })),
}));
