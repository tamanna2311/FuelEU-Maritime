// Pools HTTP adapter (inbound)
import { Router, Request, Response } from 'express';
import { CreatePool } from '../../../core/application/CreatePool';
import { PrismaPoolRepository } from '../../outbound/postgres/PrismaPoolRepository';

const router = Router();
const poolRepo = new PrismaPoolRepository();

// POST /pools — create pool with members
router.post('/', async (req: Request, res: Response) => {
    try {
        const { year, members } = req.body;
        if (!year || !members || !Array.isArray(members)) {
            return res
                .status(400)
                .json({ error: 'year and members array are required' });
        }

        const useCase = new CreatePool(poolRepo);
        const result = await useCase.execute({ year, members });
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
