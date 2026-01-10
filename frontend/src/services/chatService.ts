// Real WebSocket Chat Service using Socket.IO
import { io, Socket } from 'socket.io-client';

export interface ChatMessage {
    id: string;
    roomId: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: string;
    type: 'text' | 'image' | 'file';
    read: boolean;
    fileUrl?: string;
    fileName?: string;
}

export interface ChatRoom {
    id: string;
    name: string;
    type: 'direct' | 'group';
    participants: { id: string; name: string; avatar?: string }[];
    lastMessage?: ChatMessage;
    unreadCount: number;
    createdAt?: string;
}

export interface OnlineUser {
    id: string;
    name: string;
    email: string;
    online: boolean;
}

type MessageHandler = (message: ChatMessage) => void;
type RoomsHandler = (rooms: ChatRoom[]) => void;
type StatusHandler = (status: 'connecting' | 'connected' | 'disconnected') => void;
type TypingHandler = (data: { roomId: string; userId: string; userName: string; isTyping: boolean }) => void;
type OnlineUsersHandler = (users: OnlineUser[]) => void;
type UserStatusHandler = (data: { userId: string; online: boolean; name: string }) => void;
type ReadHandler = (data: { roomId: string; messageIds: string[]; readBy: string }) => void;

class ChatService {
    private socket: Socket | null = null;
    private messageHandlers: MessageHandler[] = [];
    private roomsHandlers: RoomsHandler[] = [];
    private statusHandlers: StatusHandler[] = [];
    private typingHandlers: TypingHandler[] = [];
    private onlineUsersHandlers: OnlineUsersHandler[] = [];
    private userStatusHandlers: UserStatusHandler[] = [];
    private readHandlers: ReadHandler[] = [];
    private serverUrl = 'http://localhost:4000';
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 10;

    connect(userData: { id: string; name: string; email: string }): void {
        if (this.socket?.connected) {
            return;
        }

        this.notifyStatus('connecting');

        this.socket = io(this.serverUrl, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: this.maxReconnectAttempts,
        });

        this.socket.on('connect', () => {
            console.log('[Chat] Connected to server');
            this.reconnectAttempts = 0;
            this.notifyStatus('connected');

            // Authenticate
            this.socket?.emit('auth', userData);
        });

        this.socket.on('disconnect', () => {
            console.log('[Chat] Disconnected from server');
            this.notifyStatus('disconnected');
        });

        this.socket.on('connect_error', (error) => {
            console.error('[Chat] Connection error:', error);
            this.reconnectAttempts++;
            if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                this.notifyStatus('disconnected');
            }
        });

        // Message handlers
        this.socket.on('new_message', (message: ChatMessage) => {
            this.messageHandlers.forEach(h => h(message));
        });

        this.socket.on('messages', (data: { roomId: string; messages: ChatMessage[] }) => {
            data.messages.forEach(msg => {
                this.messageHandlers.forEach(h => h(msg));
            });
        });

        this.socket.on('rooms', (rooms: ChatRoom[]) => {
            this.roomsHandlers.forEach(h => h(rooms));
        });

        this.socket.on('room_created', (room: ChatRoom) => {
            // Notify about new room
            this.roomsHandlers.forEach(h => h([room]));
        });

        this.socket.on('user_typing', (data: { roomId: string; userId: string; userName: string; isTyping: boolean }) => {
            this.typingHandlers.forEach(h => h(data));
        });

        this.socket.on('online_users', (users: OnlineUser[]) => {
            this.onlineUsersHandlers.forEach(h => h(users));
        });

        this.socket.on('user_status', (data: { userId: string; online: boolean; name: string }) => {
            this.userStatusHandlers.forEach(h => h(data));
        });

        this.socket.on('messages_read', (data: { roomId: string; messageIds: string[]; readBy: string }) => {
            this.readHandlers.forEach(h => h(data));
        });

        this.socket.on('error', (error: { message: string }) => {
            console.error('[Chat] Server error:', error.message);
        });
    }

    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        this.notifyStatus('disconnected');
    }

    // Send a message
    sendMessage(roomId: string, content: string, type: 'text' | 'image' | 'file' = 'text', fileUrl?: string, fileName?: string): void {
        if (!this.socket?.connected) {
            console.error('[Chat] Cannot send message: not connected');
            return;
        }

        this.socket.emit('send_message', { roomId, content, type, fileUrl, fileName });
    }

    // Get messages for a room
    getMessages(roomId: string): void {
        this.socket?.emit('get_messages', roomId);
    }

    // Get room list
    getRooms(): void {
        this.socket?.emit('get_rooms');
    }

    // Create a new room
    createRoom(name: string, type: 'direct' | 'group', participants: string[]): void {
        this.socket?.emit('create_room', { name, type, participants });
    }

    // Send typing indicator
    sendTyping(roomId: string, isTyping: boolean): void {
        this.socket?.emit('typing', { roomId, isTyping });
    }

    // Mark messages as read
    markAsRead(roomId: string, messageIds: string[]): void {
        this.socket?.emit('mark_read', { roomId, messageIds });
    }

    // Get online users
    getOnlineUsers(): void {
        this.socket?.emit('get_online_users');
    }

    // Event handlers
    onMessage(handler: MessageHandler): () => void {
        this.messageHandlers.push(handler);
        return () => {
            this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
        };
    }

    onRooms(handler: RoomsHandler): () => void {
        this.roomsHandlers.push(handler);
        return () => {
            this.roomsHandlers = this.roomsHandlers.filter(h => h !== handler);
        };
    }

    onStatus(handler: StatusHandler): () => void {
        this.statusHandlers.push(handler);
        return () => {
            this.statusHandlers = this.statusHandlers.filter(h => h !== handler);
        };
    }

    onTyping(handler: TypingHandler): () => void {
        this.typingHandlers.push(handler);
        return () => {
            this.typingHandlers = this.typingHandlers.filter(h => h !== handler);
        };
    }

    onOnlineUsers(handler: OnlineUsersHandler): () => void {
        this.onlineUsersHandlers.push(handler);
        return () => {
            this.onlineUsersHandlers = this.onlineUsersHandlers.filter(h => h !== handler);
        };
    }

    onUserStatus(handler: UserStatusHandler): () => void {
        this.userStatusHandlers.push(handler);
        return () => {
            this.userStatusHandlers = this.userStatusHandlers.filter(h => h !== handler);
        };
    }

    onMessagesRead(handler: ReadHandler): () => void {
        this.readHandlers.push(handler);
        return () => {
            this.readHandlers = this.readHandlers.filter(h => h !== handler);
        };
    }

    private notifyStatus(status: 'connecting' | 'connected' | 'disconnected'): void {
        this.statusHandlers.forEach(h => h(status));
    }

    isConnected(): boolean {
        return this.socket?.connected ?? false;
    }
}

export const chatService = new ChatService();
