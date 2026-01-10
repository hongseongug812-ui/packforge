// WebSocket Chat Service
// Real-time messaging with reconnection support

type MessageHandler = (message: ChatMessage) => void;
type StatusHandler = (status: 'connecting' | 'connected' | 'disconnected') => void;
type TypingHandler = (data: { roomId: string; userId: string; isTyping: boolean }) => void;

export interface ChatMessage {
    id: string;
    roomId: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: string;
    type: 'text' | 'image' | 'file';
    read: boolean;
}

export interface ChatRoom {
    id: string;
    name: string;
    type: 'direct' | 'group';
    participants: { id: string; name: string; avatar?: string }[];
    lastMessage?: ChatMessage;
    unreadCount: number;
}

class ChatService {
    private ws: WebSocket | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 1000;
    private messageHandlers: MessageHandler[] = [];
    private statusHandlers: StatusHandler[] = [];
    private typingHandlers: TypingHandler[] = [];
    private userId: string = '';
    private isConnecting = false;

    // Mock mode - WebSocket이 없을 때 시뮬레이션
    private mockMode = true;

    connect(userId: string): void {
        if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
            return;
        }

        this.userId = userId;
        this.isConnecting = true;
        this.notifyStatus('connecting');

        if (this.mockMode) {
            // Mock connection - 실제 WebSocket 없이 시뮬레이션
            setTimeout(() => {
                this.isConnecting = false;
                this.reconnectAttempts = 0;
                this.notifyStatus('connected');
            }, 500);
            return;
        }

        try {
            const wsUrl = `ws://localhost:4000/chat?userId=${userId}`;
            this.ws = new WebSocket(wsUrl);

            this.ws.onopen = () => {
                this.isConnecting = false;
                this.reconnectAttempts = 0;
                this.notifyStatus('connected');
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'message') {
                        this.notifyMessage(data.payload);
                    } else if (data.type === 'typing') {
                        this.notifyTyping(data.payload);
                    }
                } catch (e) {
                    console.error('Failed to parse message:', e);
                }
            };

            this.ws.onclose = () => {
                this.isConnecting = false;
                this.notifyStatus('disconnected');
                this.attemptReconnect();
            };

            this.ws.onerror = () => {
                this.isConnecting = false;
                this.notifyStatus('disconnected');
            };
        } catch (error) {
            this.isConnecting = false;
            this.notifyStatus('disconnected');
        }
    }

    disconnect(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.notifyStatus('disconnected');
    }

    sendMessage(roomId: string, content: string): ChatMessage {
        const message: ChatMessage = {
            id: `msg_${Date.now()}`,
            roomId,
            senderId: this.userId,
            senderName: '나',
            content,
            timestamp: new Date().toISOString(),
            type: 'text',
            read: true,
        };

        if (this.mockMode) {
            // Mock: 바로 메시지 발송
            this.notifyMessage(message);

            // Mock: 2초 후 자동 응답 (데모용)
            setTimeout(() => {
                const replyMessage: ChatMessage = {
                    id: `msg_${Date.now()}`,
                    roomId,
                    senderId: 'bot',
                    senderName: '시스템',
                    content: this.getMockReply(content),
                    timestamp: new Date().toISOString(),
                    type: 'text',
                    read: false,
                };
                this.notifyMessage(replyMessage);
            }, 1500);

            return message;
        }

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                type: 'message',
                payload: message,
            }));
        }

        return message;
    }

    sendTyping(roomId: string, isTyping: boolean): void {
        if (this.mockMode) return;

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                type: 'typing',
                payload: { roomId, userId: this.userId, isTyping },
            }));
        }
    }

    onMessage(handler: MessageHandler): () => void {
        this.messageHandlers.push(handler);
        return () => {
            this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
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

    private notifyMessage(message: ChatMessage): void {
        this.messageHandlers.forEach(h => h(message));
    }

    private notifyStatus(status: 'connecting' | 'connected' | 'disconnected'): void {
        this.statusHandlers.forEach(h => h(status));
    }

    private notifyTyping(data: { roomId: string; userId: string; isTyping: boolean }): void {
        this.typingHandlers.forEach(h => h(data));
    }

    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            return;
        }

        this.reconnectAttempts++;
        setTimeout(() => {
            this.connect(this.userId);
        }, this.reconnectDelay * this.reconnectAttempts);
    }

    private getMockReply(content: string): string {
        const replies = [
            '네, 확인했습니다!',
            '알겠습니다. 처리하겠습니다.',
            '감사합니다!',
            '곧 연락드리겠습니다.',
            '문의 주셔서 감사합니다.',
        ];
        return replies[Math.floor(Math.random() * replies.length)];
    }
}

export const chatService = new ChatService();
