// Routes HTTP adapter (inbound)
import { Router, Request, Response } from 'express';
import { GetRoutes } from '../../../core/application/GetRoutes';
import { SetBaseline } from '../../../core/application/SetBaseline';
import { GetComparison } from '../../../core/application/GetComparison';
import { PrismaRouteRepository } from '../../outbound/postgres/PrismaRouteRepository';

const router = Router();
const routeRepo = new PrismaRouteRepository();

// GET /routes — all routes
router.get('/', async (_req: Request, res: Response) => {
    try {
        const useCase = new GetRoutes(routeRepo);
        const routes = await useCase.execute();
        res.json(routes);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /routes/:routeId/baseline — set baseline
router.post('/:routeId/baseline', async (req: Request, res: Response) => {
    try {
        const useCase = new SetBaseline(routeRepo);
        const route = await useCase.execute(req.params.routeId);
        res.json(route);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// GET /routes/comparison — baseline vs others
router.get('/comparison', async (_req: Request, res: Response) => {
    try {
        const useCase = new GetComparison(routeRepo);
        const result = await useCase.execute();
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
