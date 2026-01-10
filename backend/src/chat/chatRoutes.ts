import { Router } from 'express';
import { getRooms, getMessages, getOnlineUsers } from './chatServer';

const router = Router();

// Get all chat rooms
router.get('/rooms', (req, res) => {
    const rooms = getRooms();
    res.json(rooms);
});

// Get messages for a specific room
router.get('/rooms/:roomId/messages', (req, res) => {
    const { roomId } = req.params;
    const roomMessages = getMessages(roomId);
    res.json(roomMessages);
});

// Get online users
router.get('/users/online', (req, res) => {
    const onlineUsers = getOnlineUsers();
    res.json(onlineUsers);
});

export default router;
