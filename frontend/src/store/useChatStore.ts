import { create } from 'zustand';
import { chatService, type ChatMessage, type ChatRoom, type OnlineUser } from '../services/chatService';

interface ChatState {
    rooms: ChatRoom[];
    messages: Record<string, ChatMessage[]>; // roomId -> messages
    activeRoomId: string | null;
    connectionStatus: 'connecting' | 'connected' | 'disconnected';
    typingUsers: Record<string, { id: string; name: string }[]>; // roomId -> users typing
    onlineUsers: OnlineUser[];
    searchQuery: string;

    // Actions
    connect: (userData: { id: string; name: string; email: string }) => void;
    disconnect: () => void;
    setActiveRoom: (roomId: string | null) => void;
    sendMessage: (content: string, type?: 'text' | 'image' | 'file', fileUrl?: string, fileName?: string) => void;
    markAsRead: (roomId: string) => void;
    createRoom: (name: string, type: 'direct' | 'group', participants: string[]) => void;
    sendTyping: (isTyping: boolean) => void;
    setSearchQuery: (query: string) => void;
    getFilteredRooms: () => ChatRoom[];
}

export const useChatStore = create<ChatState>((set, get) => ({
    rooms: [],
    messages: {},
    activeRoomId: null,
    connectionStatus: 'disconnected',
    typingUsers: {},
    onlineUsers: [],
    searchQuery: '',

    connect: (userData) => {
        chatService.connect(userData);

        // Connection status
        chatService.onStatus((status) => {
            set({ connectionStatus: status });

            // Fetch rooms when connected
            if (status === 'connected') {
                chatService.getRooms();
            }
        });

        // Rooms update
        chatService.onRooms((rooms) => {
            set((state) => {
                // Merge new rooms with existing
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

        // New messages
        chatService.onMessage((message) => {
            set((state) => {
                const roomMessages = state.messages[message.roomId] || [];

                // Avoid duplicates
                if (roomMessages.some(m => m.id === message.id)) {
                    return state;
                }

                const isActiveRoom = state.activeRoomId === message.roomId;
                const isMyMessage = message.senderId === userData.id;

                // Update unread count if not active room and not my message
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

        // Typing indicators
        chatService.onTyping((data) => {
            set((state) => {
                const current = state.typingUsers[data.roomId] || [];

                if (data.isTyping) {
                    // Add user if not already typing
                    if (!current.some(u => u.id === data.userId)) {
                        return {
                            typingUsers: {
                                ...state.typingUsers,
                                [data.roomId]: [...current, { id: data.userId, name: data.userName }],
                            },
                        };
                    }
                } else {
                    // Remove user from typing
                    return {
                        typingUsers: {
                            ...state.typingUsers,
                            [data.roomId]: current.filter(u => u.id !== data.userId),
                        },
                    };
                }
                return state;
            });
        });

        // Online users
        chatService.onOnlineUsers((users) => {
            set({ onlineUsers: users });
        });

        // User status changes
        chatService.onUserStatus((data) => {
            set((state) => {
                const updatedUsers = state.onlineUsers.map(u =>
                    u.id === data.userId ? { ...u, online: data.online } : u
                );

                // Add new user if not exists
                if (!state.onlineUsers.some(u => u.id === data.userId) && data.online) {
                    updatedUsers.push({ id: data.userId, name: data.name, email: '', online: true });
                }

                return { onlineUsers: updatedUsers };
            });
        });

        // Read receipts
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
    },

    disconnect: () => {
        chatService.disconnect();
        set({ connectionStatus: 'disconnected' });
    },

    setActiveRoom: (roomId) => {
        set({ activeRoomId: roomId });

        if (roomId) {
            // Fetch messages for this room
            chatService.getMessages(roomId);
            // Mark as read
            get().markAsRead(roomId);
        }
    },

    sendMessage: (content, type = 'text', fileUrl, fileName) => {
        const { activeRoomId } = get();
        if (!activeRoomId || !content.trim()) return;

        chatService.sendMessage(activeRoomId, content, type, fileUrl, fileName);
    },

    markAsRead: (roomId) => {
        const messages = get().messages[roomId] || [];
        const unreadIds = messages.filter(m => !m.read).map(m => m.id);

        if (unreadIds.length > 0) {
            chatService.markAsRead(roomId, unreadIds);
        }

        // Update local state
        set((state) => ({
            rooms: state.rooms.map(room =>
                room.id === roomId ? { ...room, unreadCount: 0 } : room
            ),
        }));
    },

    createRoom: (name, type, participants) => {
        chatService.createRoom(name, type, participants);
    },

    sendTyping: (isTyping) => {
        const { activeRoomId } = get();
        if (activeRoomId) {
            chatService.sendTyping(activeRoomId, isTyping);
        }
    },

    setSearchQuery: (query) => {
        set({ searchQuery: query });
    },

    getFilteredRooms: () => {
        const { rooms, searchQuery } = get();
        if (!searchQuery.trim()) return rooms;

        const lowerQuery = searchQuery.toLowerCase();
        return rooms.filter(room =>
            room.name.toLowerCase().includes(lowerQuery) ||
            room.lastMessage?.content.toLowerCase().includes(lowerQuery)
        );
    },
}));
