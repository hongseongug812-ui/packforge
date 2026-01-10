import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';

interface ChatMessage {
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

interface ChatRoom {
    id: string;
    name: string;
    type: 'direct' | 'group';
    participants: string[];
    createdAt: string;
}

interface User {
    id: string;
    name: string;
    email: string;
    socketId: string;
    online: boolean;
}

// In-memory storage (would use database in production)
const rooms: Map<string, ChatRoom> = new Map();
const messages: Map<string, ChatMessage[]> = new Map();
const users: Map<string, User> = new Map();
const socketToUser: Map<string, string> = new Map();

// Initialize default rooms
function initializeDefaultRooms() {
    const defaultRooms: ChatRoom[] = [
        { id: 'room_general', name: '전체 공지', type: 'group', participants: [], createdAt: new Date().toISOString() },
        { id: 'room_team', name: '기술팀', type: 'group', participants: [], createdAt: new Date().toISOString() },
    ];

    defaultRooms.forEach(room => {
        rooms.set(room.id, room);
        messages.set(room.id, []);
    });

    // Add some initial messages
    messages.set('room_general', [
        { id: '1', roomId: 'room_general', senderId: 'system', senderName: '시스템', content: '채팅방에 오신 것을 환영합니다!', timestamp: new Date().toISOString(), type: 'text', read: false },
    ]);
}

initializeDefaultRooms();

export function setupChatServer(httpServer: HttpServer): SocketIOServer {
    const io = new SocketIOServer(httpServer, {
        cors: {
            origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
            methods: ['GET', 'POST'],
            credentials: true,
        },
        path: '/socket.io',
    });

    io.on('connection', (socket: Socket) => {
        console.log(`[Chat] Client connected: ${socket.id}`);

        // User authentication
        socket.on('auth', (userData: { id: string; name: string; email: string }) => {
            const user: User = {
                id: userData.id || userData.email,
                name: userData.name,
                email: userData.email,
                socketId: socket.id,
                online: true,
            };

            users.set(user.id, user);
            socketToUser.set(socket.id, user.id);

            // Join all rooms the user is part of (for now, join all)
            rooms.forEach((room, roomId) => {
                socket.join(roomId);
                if (!room.participants.includes(user.id)) {
                    room.participants.push(user.id);
                }
            });

            // Broadcast online status
            io.emit('user_status', { userId: user.id, online: true, name: user.name });

            // Send room list
            socket.emit('rooms', Array.from(rooms.values()));

            // Send online users
            const onlineUsers = Array.from(users.values()).filter(u => u.online);
            socket.emit('online_users', onlineUsers);

            console.log(`[Chat] User authenticated: ${user.name} (${user.id})`);
        });

        // Get messages for a room
        socket.on('get_messages', (roomId: string) => {
            const roomMessages = messages.get(roomId) || [];
            socket.emit('messages', { roomId, messages: roomMessages });
        });

        // Send message
        socket.on('send_message', (data: { roomId: string; content: string; type?: string; fileUrl?: string; fileName?: string }) => {
            const userId = socketToUser.get(socket.id);
            const user = userId ? users.get(userId) : null;

            if (!user) {
                socket.emit('error', { message: 'User not authenticated' });
                return;
            }

            const message: ChatMessage = {
                id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                roomId: data.roomId,
                senderId: user.id,
                senderName: user.name,
                content: data.content,
                timestamp: new Date().toISOString(),
                type: (data.type as 'text' | 'image' | 'file') || 'text',
                read: false,
                fileUrl: data.fileUrl,
                fileName: data.fileName,
            };

            // Store message
            const roomMessages = messages.get(data.roomId) || [];
            roomMessages.push(message);
            messages.set(data.roomId, roomMessages);

            // Broadcast to room
            io.to(data.roomId).emit('new_message', message);

            console.log(`[Chat] Message from ${user.name} in ${data.roomId}: ${data.content.substring(0, 50)}`);
        });

        // Typing indicator
        socket.on('typing', (data: { roomId: string; isTyping: boolean }) => {
            const userId = socketToUser.get(socket.id);
            const user = userId ? users.get(userId) : null;

            if (user) {
                socket.to(data.roomId).emit('user_typing', {
                    roomId: data.roomId,
                    userId: user.id,
                    userName: user.name,
                    isTyping: data.isTyping,
                });
            }
        });

        // Mark messages as read
        socket.on('mark_read', (data: { roomId: string; messageIds: string[] }) => {
            const userId = socketToUser.get(socket.id);
            const roomMessages = messages.get(data.roomId);

            if (roomMessages && userId) {
                roomMessages.forEach(msg => {
                    if (data.messageIds.includes(msg.id)) {
                        msg.read = true;
                    }
                });

                // Notify sender that messages were read
                io.to(data.roomId).emit('messages_read', {
                    roomId: data.roomId,
                    messageIds: data.messageIds,
                    readBy: userId,
                });
            }
        });

        // Create new room
        socket.on('create_room', (data: { name: string; type: 'direct' | 'group'; participants: string[] }) => {
            const userId = socketToUser.get(socket.id);

            if (!userId) {
                socket.emit('error', { message: 'User not authenticated' });
                return;
            }

            const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const room: ChatRoom = {
                id: roomId,
                name: data.name,
                type: data.type,
                participants: [userId, ...data.participants],
                createdAt: new Date().toISOString(),
            };

            rooms.set(roomId, room);
            messages.set(roomId, []);

            // Join all participants to the room
            room.participants.forEach(participantId => {
                const participant = users.get(participantId);
                if (participant && participant.socketId) {
                    const participantSocket = io.sockets.sockets.get(participant.socketId);
                    if (participantSocket) {
                        participantSocket.join(roomId);
                    }
                }
            });

            // Notify all participants
            io.to(roomId).emit('room_created', room);

            console.log(`[Chat] Room created: ${room.name} (${roomId})`);
        });

        // Get room list
        socket.on('get_rooms', () => {
            socket.emit('rooms', Array.from(rooms.values()));
        });

        // Get online users
        socket.on('get_online_users', () => {
            const onlineUsers = Array.from(users.values()).filter(u => u.online);
            socket.emit('online_users', onlineUsers);
        });

        // Disconnect
        socket.on('disconnect', () => {
            const userId = socketToUser.get(socket.id);
            if (userId) {
                const user = users.get(userId);
                if (user) {
                    user.online = false;
                    io.emit('user_status', { userId, online: false, name: user.name });
                }
                socketToUser.delete(socket.id);
            }
            console.log(`[Chat] Client disconnected: ${socket.id}`);
        });
    });

    console.log('[Chat] Socket.IO server initialized');
    return io;
}

// REST API handlers for chat
export function getRooms(): ChatRoom[] {
    return Array.from(rooms.values());
}

export function getMessages(roomId: string): ChatMessage[] {
    return messages.get(roomId) || [];
}

export function getOnlineUsers(): User[] {
    return Array.from(users.values()).filter(u => u.online);
}
