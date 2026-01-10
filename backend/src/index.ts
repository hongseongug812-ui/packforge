import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import ticketsRouter from './routes/tickets';
import workersRouter from './routes/workers';
import chatRoutes from './chat/chatRoutes';
import { setupChatServer } from './chat/chatServer';

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 4000;

// Setup Socket.IO for chat
setupChatServer(httpServer);

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
    credentials: true,
}));
app.use(express.json());

// API Routes
app.use('/api/tickets', ticketsRouter);
app.use('/api/workers', workersRouter);
app.use('/api/chat', chatRoutes);

// Health check (useful for AWS load balancer)
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root route
app.get('/', (_req, res) => {
    res.json({
        message: '현장업무 SaaS API',
        version: '1.0.0',
        endpoints: {
            tickets: '/api/tickets',
            workers: '/api/workers',
            chat: '/api/chat',
            health: '/health',
            websocket: '/socket.io',
        },
    });
});

// Start server with HTTP (for Socket.IO)
httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`💬 Chat WebSocket available at ws://localhost:${PORT}`);
    console.log(`📋 API Docs: http://localhost:${PORT}`);
});

export default app;

