// Compliance HTTP adapter (inbound)
import { Router, Request, Response } from 'express';
import { ComputeCB } from '../../../core/application/ComputeCB';
import { GetAdjustedCB } from '../../../core/application/GetAdjustedCB';
import { PrismaComplianceRepository } from '../../outbound/postgres/PrismaComplianceRepository';
import { PrismaRouteRepository } from '../../outbound/postgres/PrismaRouteRepository';
import { PrismaBankingRepository } from '../../outbound/postgres/PrismaBankingRepository';

const router = Router();
const complianceRepo = new PrismaComplianceRepository();
const routeRepo = new PrismaRouteRepository();
const bankingRepo = new PrismaBankingRepository();

// GET /compliance/cb?shipId=X&year=YYYY — compute and return CB
router.get('/cb', async (req: Request, res: Response) => {
    try {
        const { shipId, year } = req.query;
        if (!shipId || !year) {
            return res.status(400).json({ error: 'shipId and year are required' });
        }
        const useCase = new ComputeCB(complianceRepo, routeRepo);
        const result = await useCase.execute(
            shipId as string,
            parseInt(year as string)
        );
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// GET /compliance/adjusted-cb?shipId=X&year=YYYY — CB after banking
router.get('/adjusted-cb', async (req: Request, res: Response) => {
    try {
        const { shipId, year } = req.query;
        if (!shipId || !year) {
            return res.status(400).json({ error: 'shipId and year are required' });
        }
        const useCase = new GetAdjustedCB(complianceRepo, bankingRepo);
        const result = await useCase.execute(
            shipId as string,
            parseInt(year as string)
        );
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
