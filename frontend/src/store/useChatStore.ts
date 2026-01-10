import { create } from 'zustand';
import { chatService, type ChatMessage, type ChatRoom } from '../services/chatService';

interface ChatState {
    rooms: ChatRoom[];
    messages: Record<string, ChatMessage[]>; // roomId -> messages
    activeRoomId: string | null;
    connectionStatus: 'connecting' | 'connected' | 'disconnected';
    typingUsers: Record<string, string[]>; // roomId -> userIds

    // Actions
    connect: (userId: string) => void;
    disconnect: () => void;
    setActiveRoom: (roomId: string | null) => void;
    sendMessage: (content: string) => void;
    markAsRead: (roomId: string) => void;
    addMessage: (message: ChatMessage) => void;
}

// Mock rooms data
const mockRooms: ChatRoom[] = [
    {
        id: 'room_general',
        name: '전체 공지',
        type: 'group',
        participants: [
            { id: '1', name: '김철수' },
            { id: '2', name: '이영희' },
            { id: '3', name: '박지민' },
        ],
        unreadCount: 2,
    },
    {
        id: 'room_team',
        name: '기술팀',
        type: 'group',
        participants: [
            { id: '1', name: '김철수' },
            { id: '2', name: '이영희' },
        ],
        unreadCount: 0,
    },
    {
        id: 'room_direct_1',
        name: '김철수',
        type: 'direct',
        participants: [{ id: '1', name: '김철수' }],
        unreadCount: 1,
    },
    {
        id: 'room_direct_2',
        name: '박매니저',
        type: 'direct',
        participants: [{ id: 'manager', name: '박매니저' }],
        unreadCount: 0,
    },
];

// Mock messages
const mockMessages: Record<string, ChatMessage[]> = {
    'room_general': [
        { id: '1', roomId: 'room_general', senderId: 'manager', senderName: '박매니저', content: '안녕하세요, 이번 주 회의 일정 공지드립니다.', timestamp: '2026-01-10T09:00:00', type: 'text', read: true },
        { id: '2', roomId: 'room_general', senderId: '1', senderName: '김철수', content: '네, 확인했습니다!', timestamp: '2026-01-10T09:05:00', type: 'text', read: true },
        { id: '3', roomId: 'room_general', senderId: 'manager', senderName: '박매니저', content: '수요일 오후 2시에 진행됩니다.', timestamp: '2026-01-10T09:10:00', type: 'text', read: false },
    ],
    'room_team': [
        { id: '4', roomId: 'room_team', senderId: '2', senderName: '이영희', content: '오늘 작업 잘 마무리했습니다.', timestamp: '2026-01-10T17:00:00', type: 'text', read: true },
    ],
    'room_direct_1': [
        { id: '5', roomId: 'room_direct_1', senderId: '1', senderName: '김철수', content: '혹시 내일 시간 괜찮으세요?', timestamp: '2026-01-10T14:00:00', type: 'text', read: false },
    ],
};

export const useChatStore = create<ChatState>((set, get) => ({
    rooms: mockRooms,
    messages: mockMessages,
    activeRoomId: null,
    connectionStatus: 'disconnected',
    typingUsers: {},

    connect: (userId: string) => {
        chatService.connect(userId);

        chatService.onStatus((status) => {
            set({ connectionStatus: status });
        });

        chatService.onMessage((message) => {
            get().addMessage(message);
        });

        chatService.onTyping(({ roomId, userId, isTyping }) => {
            set((state) => {
                const current = state.typingUsers[roomId] || [];
                if (isTyping && !current.includes(userId)) {
                    return { typingUsers: { ...state.typingUsers, [roomId]: [...current, userId] } };
                } else if (!isTyping) {
                    return { typingUsers: { ...state.typingUsers, [roomId]: current.filter(id => id !== userId) } };
                }
                return state;
            });
        });
    },

    disconnect: () => {
        chatService.disconnect();
    },

    setActiveRoom: (roomId: string | null) => {
        set({ activeRoomId: roomId });
        if (roomId) {
            get().markAsRead(roomId);
        }
    },

    sendMessage: (content: string) => {
        const { activeRoomId } = get();
        if (!activeRoomId || !content.trim()) return;

        const message = chatService.sendMessage(activeRoomId, content);
        get().addMessage(message);
    },

    markAsRead: (roomId: string) => {
        set((state) => ({
            rooms: state.rooms.map(room =>
                room.id === roomId ? { ...room, unreadCount: 0 } : room
            ),
            messages: {
                ...state.messages,
                [roomId]: (state.messages[roomId] || []).map(msg => ({ ...msg, read: true })),
            },
        }));
    },

    addMessage: (message: ChatMessage) => {
        set((state) => {
            const roomMessages = state.messages[message.roomId] || [];
            // Avoid duplicates
            if (roomMessages.some(m => m.id === message.id)) {
                return state;
            }

            const isActiveRoom = state.activeRoomId === message.roomId;

            return {
                messages: {
                    ...state.messages,
                    [message.roomId]: [...roomMessages, message],
                },
                rooms: state.rooms.map(room =>
                    room.id === message.roomId
                        ? {
                            ...room,
                            lastMessage: message,
                            unreadCount: isActiveRoom ? 0 : room.unreadCount + 1,
                        }
                        : room
                ),
            };
        });
    },
}));
