// Real WebSocket Chat Service using Socket.IO with Discord-like features
import { io, Socket } from 'socket.io-client';

export interface Reaction {
    emoji: string;
    users: string[];
}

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
    // Discord-like features
    reactions?: Reaction[];
    replyTo?: { id: string; senderName: string; content: string };
    edited?: boolean;
    editedAt?: string;
    deleted?: boolean;
    pinned?: boolean;
    mentions?: string[];
}

export interface ChatRoom {
    id: string;
    name: string;
    type: 'direct' | 'group';
    participants: { id: string; name: string; avatar?: string }[];
    lastMessage?: ChatMessage;
    unreadCount: number;
    createdAt?: string;
    pinnedMessages?: string[];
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
type ReactionHandler = (data: { roomId: string; messageId: string; reactions: Reaction[] }) => void;
type EditHandler = (data: { roomId: string; messageId: string; content: string; editedAt: string }) => void;
type DeleteHandler = (data: { roomId: string; messageId: string }) => void;
type PinHandler = (data: { roomId: string; messageId: string; pinned: boolean }) => void;
type MentionHandler = (data: { roomId: string; message: ChatMessage; mentionedBy: string }) => void;

class ChatService {
    private socket: Socket | null = null;
    private messageHandlers: MessageHandler[] = [];
    private roomsHandlers: RoomsHandler[] = [];
    private statusHandlers: StatusHandler[] = [];
    private typingHandlers: TypingHandler[] = [];
    private onlineUsersHandlers: OnlineUsersHandler[] = [];
    private userStatusHandlers: UserStatusHandler[] = [];
    private readHandlers: ReadHandler[] = [];
    private reactionHandlers: ReactionHandler[] = [];
    private editHandlers: EditHandler[] = [];
    private deleteHandlers: DeleteHandler[] = [];
    private pinHandlers: PinHandler[] = [];
    private mentionHandlers: MentionHandler[] = [];
    private serverUrl = 'http://localhost:4000';
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 10;

    connect(userData: { id: string; name: string; email: string }): void {
        if (this.socket?.connected) return;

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

        // Core events
        this.socket.on('new_message', (message: ChatMessage) => {
            this.messageHandlers.forEach(h => h(message));
        });

        this.socket.on('messages', (data: { roomId: string; messages: ChatMessage[] }) => {
            data.messages.forEach(msg => this.messageHandlers.forEach(h => h(msg)));
        });

        this.socket.on('rooms', (rooms: ChatRoom[]) => {
            this.roomsHandlers.forEach(h => h(rooms));
        });

        this.socket.on('room_created', (room: ChatRoom) => {
            this.roomsHandlers.forEach(h => h([room]));
        });

        this.socket.on('user_typing', (data) => {
            this.typingHandlers.forEach(h => h(data));
        });

        this.socket.on('online_users', (users) => {
            this.onlineUsersHandlers.forEach(h => h(users));
        });

        this.socket.on('user_status', (data) => {
            this.userStatusHandlers.forEach(h => h(data));
        });

        this.socket.on('messages_read', (data) => {
            this.readHandlers.forEach(h => h(data));
        });

        // Discord-like events
        this.socket.on('message_reaction', (data) => {
            this.reactionHandlers.forEach(h => h(data));
        });

        this.socket.on('message_edited', (data) => {
            this.editHandlers.forEach(h => h(data));
        });

        this.socket.on('message_deleted', (data) => {
            this.deleteHandlers.forEach(h => h(data));
        });

        this.socket.on('message_pinned', (data) => {
            this.pinHandlers.forEach(h => h(data));
        });

        this.socket.on('mention', (data) => {
            this.mentionHandlers.forEach(h => h(data));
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

    // Send message with reply and mentions
    sendMessage(
        roomId: string,
        content: string,
        type: 'text' | 'image' | 'file' = 'text',
        options?: {
            fileUrl?: string;
            fileName?: string;
            replyTo?: { id: string; senderName: string; content: string };
            mentions?: string[];
        }
    ): void {
        if (!this.socket?.connected) return;
        this.socket.emit('send_message', {
            roomId,
            content,
            type,
            ...options
        });
    }

    // Reactions
    addReaction(roomId: string, messageId: string, emoji: string): void {
        this.socket?.emit('add_reaction', { roomId, messageId, emoji });
    }

    removeReaction(roomId: string, messageId: string, emoji: string): void {
        this.socket?.emit('remove_reaction', { roomId, messageId, emoji });
    }

    // Edit/Delete
    editMessage(roomId: string, messageId: string, content: string): void {
        this.socket?.emit('edit_message', { roomId, messageId, content });
    }

    deleteMessage(roomId: string, messageId: string): void {
        this.socket?.emit('delete_message', { roomId, messageId });
    }

    // Pin
    pinMessage(roomId: string, messageId: string): void {
        this.socket?.emit('pin_message', { roomId, messageId });
    }

    unpinMessage(roomId: string, messageId: string): void {
        this.socket?.emit('unpin_message', { roomId, messageId });
    }

    getPinnedMessages(roomId: string): void {
        this.socket?.emit('get_pinned_messages', roomId);
    }

    // Other methods
    getMessages(roomId: string): void {
        this.socket?.emit('get_messages', roomId);
    }

    getRooms(): void {
        this.socket?.emit('get_rooms');
    }

    createRoom(name: string, type: 'direct' | 'group', participants: string[]): void {
        this.socket?.emit('create_room', { name, type, participants });
    }

    sendTyping(roomId: string, isTyping: boolean): void {
        this.socket?.emit('typing', { roomId, isTyping });
    }

    markAsRead(roomId: string, messageIds: string[]): void {
        this.socket?.emit('mark_read', { roomId, messageIds });
    }

    getOnlineUsers(): void {
        this.socket?.emit('get_online_users');
    }

    // Event handlers
    onMessage(handler: MessageHandler): () => void {
        this.messageHandlers.push(handler);
        return () => { this.messageHandlers = this.messageHandlers.filter(h => h !== handler); };
    }

    onRooms(handler: RoomsHandler): () => void {
        this.roomsHandlers.push(handler);
        return () => { this.roomsHandlers = this.roomsHandlers.filter(h => h !== handler); };
    }

    onStatus(handler: StatusHandler): () => void {
        this.statusHandlers.push(handler);
        return () => { this.statusHandlers = this.statusHandlers.filter(h => h !== handler); };
    }

    onTyping(handler: TypingHandler): () => void {
        this.typingHandlers.push(handler);
        return () => { this.typingHandlers = this.typingHandlers.filter(h => h !== handler); };
    }

    onOnlineUsers(handler: OnlineUsersHandler): () => void {
        this.onlineUsersHandlers.push(handler);
        return () => { this.onlineUsersHandlers = this.onlineUsersHandlers.filter(h => h !== handler); };
    }

    onUserStatus(handler: UserStatusHandler): () => void {
        this.userStatusHandlers.push(handler);
        return () => { this.userStatusHandlers = this.userStatusHandlers.filter(h => h !== handler); };
    }

    onMessagesRead(handler: ReadHandler): () => void {
        this.readHandlers.push(handler);
        return () => { this.readHandlers = this.readHandlers.filter(h => h !== handler); };
    }

    onReaction(handler: ReactionHandler): () => void {
        this.reactionHandlers.push(handler);
        return () => { this.reactionHandlers = this.reactionHandlers.filter(h => h !== handler); };
    }

    onEdit(handler: EditHandler): () => void {
        this.editHandlers.push(handler);
        return () => { this.editHandlers = this.editHandlers.filter(h => h !== handler); };
    }

    onDelete(handler: DeleteHandler): () => void {
        this.deleteHandlers.push(handler);
        return () => { this.deleteHandlers = this.deleteHandlers.filter(h => h !== handler); };
    }

    onPin(handler: PinHandler): () => void {
        this.pinHandlers.push(handler);
        return () => { this.pinHandlers = this.pinHandlers.filter(h => h !== handler); };
    }

    onMention(handler: MentionHandler): () => void {
        this.mentionHandlers.push(handler);
        return () => { this.mentionHandlers = this.mentionHandlers.filter(h => h !== handler); };
    }

    private notifyStatus(status: 'connecting' | 'connected' | 'disconnected'): void {
        this.statusHandlers.forEach(h => h(status));
    }

    isConnected(): boolean {
        return this.socket?.connected ?? false;
    }

    getSocket(): Socket | null {
        return this.socket;
    }
}


export const chatService = new ChatService();
