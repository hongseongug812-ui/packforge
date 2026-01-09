import { Router, Request, Response } from 'express';
import { workers as initialWorkers } from '../_mock/initialData';
import { Worker } from '../types';

const router = Router();

// In-memory storage (will be replaced with DB in production)
let workers: Worker[] = [...initialWorkers];

// GET /api/workers - 모든 직원 조회
router.get('/', (_req: Request, res: Response) => {
    res.json(workers);
});

// GET /api/workers/:id - 특정 직원 조회
router.get('/:id', (req: Request, res: Response) => {
    const worker = workers.find(w => w.id === req.params.id);
    if (!worker) {
        return res.status(404).json({ error: 'Worker not found' });
    }
    res.json(worker);
});

// POST /api/workers - 직원 생성
router.post('/', (req: Request, res: Response) => {
    const newWorker: Worker = {
        ...req.body,
        id: `w${Date.now()}`,
    };
    workers.push(newWorker);
    res.status(201).json(newWorker);
});

// PUT /api/workers/:id - 직원 수정
router.put('/:id', (req: Request, res: Response) => {
    const index = workers.findIndex(w => w.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Worker not found' });
    }
    workers[index] = { ...workers[index], ...req.body };
    res.json(workers[index]);
});

// DELETE /api/workers/:id - 직원 삭제
router.delete('/:id', (req: Request, res: Response) => {
    const index = workers.findIndex(w => w.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Worker not found' });
    }
    const deleted = workers.splice(index, 1);
    res.json(deleted[0]);
});

export default router;
