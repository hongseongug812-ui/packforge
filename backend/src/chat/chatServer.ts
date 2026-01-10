import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';

interface Reaction {
    emoji: string;
    users: string[]; // user IDs
}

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
    // Discord-like features
    reactions?: Reaction[];
    replyTo?: { id: string; senderName: string; content: string };
    edited?: boolean;
    editedAt?: string;
    deleted?: boolean;
    pinned?: boolean;
    mentions?: string[]; // user IDs mentioned
}

interface ChatRoom {
    id: string;
    name: string;
    type: 'direct' | 'group';
    participants: string[];
    createdAt: string;
    pinnedMessages?: string[]; // message IDs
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

// Voice channel storage
interface VoiceParticipant {
    id: string;
    name: string;
    muted: boolean;
    deafened: boolean;
}
const voiceChannels: Map<string, VoiceParticipant[]> = new Map(); // roomId -> participants

// Whiteboard storage
interface DrawingData {
    id: string;
    tool: 'pen' | 'eraser' | 'line' | 'rect' | 'circle' | 'text';
    color: string;
    width: number;
    points: { x: number; y: number }[];
    text?: string;
    userId: string;
    userName: string;
}
const whiteboards: Map<string, DrawingData[]> = new Map(); // roomId -> drawings

// Initialize default rooms
function initializeDefaultRooms() {
    const defaultRooms: ChatRoom[] = [
        { id: 'room_general', name: '전체 공지', type: 'group', participants: [], createdAt: new Date().toISOString(), pinnedMessages: [] },
        { id: 'room_team', name: '기술팀', type: 'group', participants: [], createdAt: new Date().toISOString(), pinnedMessages: [] },
    ];

    defaultRooms.forEach(room => {
        rooms.set(room.id, room);
        messages.set(room.id, []);
    });

    // Add some initial messages
    messages.set('room_general', [
        { id: '1', roomId: 'room_general', senderId: 'system', senderName: '시스템', content: '채팅방에 오신 것을 환영합니다!', timestamp: new Date().toISOString(), type: 'text', read: false, reactions: [] },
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

            // Join all rooms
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
            socket.emit('messages', { roomId, messages: roomMessages.filter(m => !m.deleted) });
        });

        // Send message with reply and mentions support
        socket.on('send_message', (data: {
            roomId: string;
            content: string;
            type?: string;
            fileUrl?: string;
            fileName?: string;
            replyTo?: { id: string; senderName: string; content: string };
            mentions?: string[];
        }) => {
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
                reactions: [],
                replyTo: data.replyTo,
                mentions: data.mentions || [],
            };

            // Store message
            const roomMessages = messages.get(data.roomId) || [];
            roomMessages.push(message);
            messages.set(data.roomId, roomMessages);

            // Broadcast to room
            io.to(data.roomId).emit('new_message', message);

            // Send notifications for mentions
            if (data.mentions && data.mentions.length > 0) {
                data.mentions.forEach(mentionedId => {
                    const mentionedUser = users.get(mentionedId);
                    if (mentionedUser && mentionedUser.socketId) {
                        io.to(mentionedUser.socketId).emit('mention', {
                            roomId: data.roomId,
                            message,
                            mentionedBy: user.name,
                        });
                    }
                });
            }

            console.log(`[Chat] Message from ${user.name} in ${data.roomId}: ${data.content.substring(0, 50)}`);
        });

        // Add reaction to message
        socket.on('add_reaction', (data: { roomId: string; messageId: string; emoji: string }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const roomMessages = messages.get(data.roomId);
            if (!roomMessages) return;

            const message = roomMessages.find(m => m.id === data.messageId);
            if (!message) return;

            if (!message.reactions) message.reactions = [];

            // Find or create reaction
            let reaction = message.reactions.find(r => r.emoji === data.emoji);
            if (reaction) {
                if (!reaction.users.includes(userId)) {
                    reaction.users.push(userId);
                }
            } else {
                message.reactions.push({ emoji: data.emoji, users: [userId] });
            }

            io.to(data.roomId).emit('message_reaction', {
                roomId: data.roomId,
                messageId: data.messageId,
                reactions: message.reactions,
            });

            console.log(`[Chat] Reaction ${data.emoji} added to message ${data.messageId}`);
        });

        // Remove reaction from message
        socket.on('remove_reaction', (data: { roomId: string; messageId: string; emoji: string }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const roomMessages = messages.get(data.roomId);
            if (!roomMessages) return;

            const message = roomMessages.find(m => m.id === data.messageId);
            if (!message || !message.reactions) return;

            const reaction = message.reactions.find(r => r.emoji === data.emoji);
            if (reaction) {
                reaction.users = reaction.users.filter(u => u !== userId);
                if (reaction.users.length === 0) {
                    message.reactions = message.reactions.filter(r => r.emoji !== data.emoji);
                }
            }

            io.to(data.roomId).emit('message_reaction', {
                roomId: data.roomId,
                messageId: data.messageId,
                reactions: message.reactions,
            });
        });

        // Edit message
        socket.on('edit_message', (data: { roomId: string; messageId: string; content: string }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const roomMessages = messages.get(data.roomId);
            if (!roomMessages) return;

            const message = roomMessages.find(m => m.id === data.messageId);
            if (!message || message.senderId !== userId) {
                socket.emit('error', { message: 'Cannot edit this message' });
                return;
            }

            message.content = data.content;
            message.edited = true;
            message.editedAt = new Date().toISOString();

            io.to(data.roomId).emit('message_edited', {
                roomId: data.roomId,
                messageId: data.messageId,
                content: data.content,
                editedAt: message.editedAt,
            });

            console.log(`[Chat] Message ${data.messageId} edited`);
        });

        // Delete message
        socket.on('delete_message', (data: { roomId: string; messageId: string }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const roomMessages = messages.get(data.roomId);
            if (!roomMessages) return;

            const message = roomMessages.find(m => m.id === data.messageId);
            if (!message || message.senderId !== userId) {
                socket.emit('error', { message: 'Cannot delete this message' });
                return;
            }

            message.deleted = true;
            message.content = '삭제된 메시지입니다';

            io.to(data.roomId).emit('message_deleted', {
                roomId: data.roomId,
                messageId: data.messageId,
            });

            console.log(`[Chat] Message ${data.messageId} deleted`);
        });

        // Pin message
        socket.on('pin_message', (data: { roomId: string; messageId: string }) => {
            const roomMessages = messages.get(data.roomId);
            const room = rooms.get(data.roomId);
            if (!roomMessages || !room) return;

            const message = roomMessages.find(m => m.id === data.messageId);
            if (!message) return;

            message.pinned = true;
            if (!room.pinnedMessages) room.pinnedMessages = [];
            if (!room.pinnedMessages.includes(data.messageId)) {
                room.pinnedMessages.push(data.messageId);
            }

            io.to(data.roomId).emit('message_pinned', {
                roomId: data.roomId,
                messageId: data.messageId,
                pinned: true,
            });

            console.log(`[Chat] Message ${data.messageId} pinned`);
        });

        // Unpin message
        socket.on('unpin_message', (data: { roomId: string; messageId: string }) => {
            const roomMessages = messages.get(data.roomId);
            const room = rooms.get(data.roomId);
            if (!roomMessages || !room) return;

            const message = roomMessages.find(m => m.id === data.messageId);
            if (!message) return;

            message.pinned = false;
            if (room.pinnedMessages) {
                room.pinnedMessages = room.pinnedMessages.filter(id => id !== data.messageId);
            }

            io.to(data.roomId).emit('message_pinned', {
                roomId: data.roomId,
                messageId: data.messageId,
                pinned: false,
            });
        });

        // Get pinned messages
        socket.on('get_pinned_messages', (roomId: string) => {
            const room = rooms.get(roomId);
            const roomMessages = messages.get(roomId);
            if (!room || !roomMessages) return;

            const pinnedMessages = roomMessages.filter(m => m.pinned);
            socket.emit('pinned_messages', { roomId, messages: pinnedMessages });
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
                pinnedMessages: [],
            };

            rooms.set(roomId, room);
            messages.set(roomId, []);

            // Join creator first
            socket.join(roomId);

            // Join other participants
            room.participants.forEach(participantId => {
                const participant = users.get(participantId);
                if (participant && participant.socketId && participant.socketId !== socket.id) {
                    const participantSocket = io.sockets.sockets.get(participant.socketId);
                    if (participantSocket) {
                        participantSocket.join(roomId);
                    }
                }
            });

            // Emit to all in room (including creator)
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

        // ========== VOICE CHANNEL (WebRTC Signaling) ==========

        // Join voice channel
        socket.on('voice_join', (data: { roomId: string }) => {
            const userId = socketToUser.get(socket.id);
            const user = userId ? users.get(userId) : null;
            if (!user) return;

            const participant: VoiceParticipant = {
                id: user.id,
                name: user.name,
                muted: false,
                deafened: false,
            };

            let channelParticipants = voiceChannels.get(data.roomId) || [];
            if (!channelParticipants.some(p => p.id === user.id)) {
                channelParticipants.push(participant);
                voiceChannels.set(data.roomId, channelParticipants);
            }

            // Join voice room for signaling
            socket.join(`voice_${data.roomId}`);

            // Notify others in the channel
            io.to(`voice_${data.roomId}`).emit('voice_user_joined', {
                roomId: data.roomId,
                user: participant,
                participants: channelParticipants,
            });

            console.log(`[Voice] ${user.name} joined voice channel ${data.roomId}`);
        });

        // Leave voice channel
        socket.on('voice_leave', (data: { roomId: string }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            let channelParticipants = voiceChannels.get(data.roomId) || [];
            channelParticipants = channelParticipants.filter(p => p.id !== userId);
            voiceChannels.set(data.roomId, channelParticipants);

            socket.leave(`voice_${data.roomId}`);

            io.to(`voice_${data.roomId}`).emit('voice_user_left', {
                roomId: data.roomId,
                oderId: userId,
                participants: channelParticipants,
            });

            console.log(`[Voice] ${userId} left voice channel ${data.roomId}`);
        });

        // Get voice channel participants
        socket.on('voice_get_participants', (roomId: string) => {
            const participants = voiceChannels.get(roomId) || [];
            socket.emit('voice_participants', { roomId, participants });
        });

        // WebRTC Signaling: Offer
        socket.on('voice_offer', (data: { roomId: string; targetUserId: string; offer: unknown }) => {
            const userId = socketToUser.get(socket.id);
            const user = userId ? users.get(userId) : null;
            if (!user) return;

            const targetUser = users.get(data.targetUserId);
            if (targetUser && targetUser.socketId) {
                io.to(targetUser.socketId).emit('voice_offer', {
                    roomId: data.roomId,
                    fromUserId: user.id,
                    fromUserName: user.name,
                    offer: data.offer,
                });
            }
        });

        // WebRTC Signaling: Answer
        socket.on('voice_answer', (data: { roomId: string; targetUserId: string; answer: unknown }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const targetUser = users.get(data.targetUserId);
            if (targetUser && targetUser.socketId) {
                io.to(targetUser.socketId).emit('voice_answer', {
                    roomId: data.roomId,
                    fromUserId: userId,
                    answer: data.answer,
                });
            }
        });

        // WebRTC Signaling: ICE Candidate
        socket.on('voice_ice_candidate', (data: { roomId: string; targetUserId: string; candidate: unknown }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const targetUser = users.get(data.targetUserId);
            if (targetUser && targetUser.socketId) {
                io.to(targetUser.socketId).emit('voice_ice_candidate', {
                    roomId: data.roomId,
                    fromUserId: userId,
                    candidate: data.candidate,
                });
            }
        });

        // Mute/Unmute
        socket.on('voice_mute', (data: { roomId: string; muted: boolean }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const channelParticipants = voiceChannels.get(data.roomId) || [];
            const participant = channelParticipants.find(p => p.id === userId);
            if (participant) {
                participant.muted = data.muted;
            }

            io.to(`voice_${data.roomId}`).emit('voice_user_muted', {
                roomId: data.roomId,
                oderId: userId,
                muted: data.muted,
            });
        });

        // Deafen/Undeafen
        socket.on('voice_deafen', (data: { roomId: string; deafened: boolean }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            const channelParticipants = voiceChannels.get(data.roomId) || [];
            const participant = channelParticipants.find(p => p.id === userId);
            if (participant) {
                participant.deafened = data.deafened;
            }

            io.to(`voice_${data.roomId}`).emit('voice_user_deafened', {
                roomId: data.roomId,
                oderId: userId,
                deafened: data.deafened,
            });
        });

        // ========== WHITEBOARD (Collaborative Drawing) ==========

        // Join whiteboard room
        socket.on('whiteboard_join', (roomId: string) => {
            socket.join(`whiteboard_${roomId}`);
            const drawings = whiteboards.get(roomId) || [];
            socket.emit('whiteboard_init', { roomId, drawings });
            console.log(`[Whiteboard] User joined whiteboard for room ${roomId}`);
        });

        // Leave whiteboard room
        socket.on('whiteboard_leave', (roomId: string) => {
            socket.leave(`whiteboard_${roomId}`);
        });

        // Draw event
        socket.on('whiteboard_draw', (data: { roomId: string; drawing: DrawingData }) => {
            const userId = socketToUser.get(socket.id);
            const user = userId ? users.get(userId) : null;
            if (!user) return;

            data.drawing.userId = user.id;
            data.drawing.userName = user.name;
            data.drawing.id = `draw_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

            let drawings = whiteboards.get(data.roomId) || [];
            drawings.push(data.drawing);
            whiteboards.set(data.roomId, drawings);

            // Broadcast to all in whiteboard room except sender
            socket.to(`whiteboard_${data.roomId}`).emit('whiteboard_draw', {
                roomId: data.roomId,
                drawing: data.drawing,
            });
        });

        // Undo last drawing
        socket.on('whiteboard_undo', (data: { roomId: string }) => {
            const userId = socketToUser.get(socket.id);
            if (!userId) return;

            let drawings = whiteboards.get(data.roomId) || [];
            // Find and remove last drawing by this user
            for (let i = drawings.length - 1; i >= 0; i--) {
                if (drawings[i].userId === userId) {
                    const removed = drawings.splice(i, 1)[0];
                    whiteboards.set(data.roomId, drawings);
                    io.to(`whiteboard_${data.roomId}`).emit('whiteboard_undo', {
                        roomId: data.roomId,
                        drawingId: removed.id,
                        userId,
                    });
                    break;
                }
            }
        });

        // Clear whiteboard
        socket.on('whiteboard_clear', (data: { roomId: string }) => {
            whiteboards.set(data.roomId, []);
            io.to(`whiteboard_${data.roomId}`).emit('whiteboard_clear', { roomId: data.roomId });
            console.log(`[Whiteboard] Cleared whiteboard for room ${data.roomId}`);
        });

        // Get all drawings
        socket.on('whiteboard_get', (roomId: string) => {
            const drawings = whiteboards.get(roomId) || [];
            socket.emit('whiteboard_init', { roomId, drawings });
        });

        // ========== URGENT ANNOUNCEMENT NOTIFICATION ==========
        socket.on('urgent_announcement', (data: {
            title: string;
            content: string;
            type: 'urgent' | 'important';
            author: string;
            date: string;
        }) => {
            console.log(`[Announcement] ${data.type.toUpperCase()}: ${data.title} by ${data.author}`);

            // Broadcast to ALL connected users
            io.emit('urgent_announcement', {
                id: `ann_${Date.now()}`,
                title: data.title,
                content: data.content,
                type: data.type,
                author: data.author,
                date: data.date,
                timestamp: new Date().toISOString()
            });
        });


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

    console.log('[Chat] Socket.IO server initialized with Discord-like features');
    return io;
}

// REST API handlers
export function getRooms(): ChatRoom[] {
    return Array.from(rooms.values());
}

export function getMessages(roomId: string): ChatMessage[] {
    return (messages.get(roomId) || []).filter(m => !m.deleted);
}

export function getOnlineUsers(): User[] {
    return Array.from(users.values()).filter(u => u.online);
}

export function getPinnedMessages(roomId: string): ChatMessage[] {
    return (messages.get(roomId) || []).filter(m => m.pinned && !m.deleted);
}
