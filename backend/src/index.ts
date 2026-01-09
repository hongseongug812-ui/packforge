import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import ticketsRouter from './routes/tickets';
import workersRouter from './routes/workers';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());

// API Routes
app.use('/api/tickets', ticketsRouter);
app.use('/api/workers', workersRouter);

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
            health: '/health',
        },
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📋 API Docs: http://localhost:${PORT}`);
});

export default app;
