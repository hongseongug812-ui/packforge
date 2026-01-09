import { Router, Request, Response } from 'express';
import { tickets as initialTickets } from '../_mock/initialData';
import { Ticket } from '../types';

const router = Router();

// In-memory storage (will be replaced with DB in production)
let tickets: Ticket[] = [...initialTickets];

// GET /api/tickets - 모든 티켓 조회
router.get('/', (_req: Request, res: Response) => {
    res.json(tickets);
});

// GET /api/tickets/:id - 특정 티켓 조회
router.get('/:id', (req: Request, res: Response) => {
    const ticket = tickets.find(t => t.id === req.params.id);
    if (!ticket) {
        return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json(ticket);
});

// POST /api/tickets - 티켓 생성
router.post('/', (req: Request, res: Response) => {
    const newTicket: Ticket = {
        ...req.body,
        id: `t${Date.now()}`,
        result: { checkInTime: null, formData: {}, signature: null },
    };
    tickets.push(newTicket);
    res.status(201).json(newTicket);
});

// PUT /api/tickets/:id - 티켓 수정
router.put('/:id', (req: Request, res: Response) => {
    const index = tickets.findIndex(t => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Ticket not found' });
    }
    tickets[index] = { ...tickets[index], ...req.body };
    res.json(tickets[index]);
});

// PATCH /api/tickets/:id/assign - 티켓 할당
router.patch('/:id/assign', (req: Request, res: Response) => {
    const { workerId } = req.body;
    const index = tickets.findIndex(t => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Ticket not found' });
    }
    tickets[index] = {
        ...tickets[index],
        assignedWorkerId: workerId,
        status: workerId ? 'Assigned' : 'Unassigned',
    };
    res.json(tickets[index]);
});

// PATCH /api/tickets/:id/complete - 티켓 완료
router.patch('/:id/complete', (req: Request, res: Response) => {
    const { checkInTime, formData, signature } = req.body;
    const index = tickets.findIndex(t => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Ticket not found' });
    }
    tickets[index] = {
        ...tickets[index],
        status: 'Done',
        result: { checkInTime, formData, signature },
    };
    res.json(tickets[index]);
});

// DELETE /api/tickets/:id - 티켓 삭제
router.delete('/:id', (req: Request, res: Response) => {
    const index = tickets.findIndex(t => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Ticket not found' });
    }
    const deleted = tickets.splice(index, 1);
    res.json(deleted[0]);
});

export default router;
