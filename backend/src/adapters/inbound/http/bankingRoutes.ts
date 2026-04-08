// Banking HTTP adapter (inbound)
import { Router, Request, Response } from 'express';
import { BankSurplus } from '../../../core/application/BankSurplus';
import { ApplyBanked } from '../../../core/application/ApplyBanked';
import { GetBankRecords } from '../../../core/application/GetBankRecords';
import { PrismaBankingRepository } from '../../outbound/postgres/PrismaBankingRepository';
import { PrismaComplianceRepository } from '../../outbound/postgres/PrismaComplianceRepository';

const router = Router();
const bankingRepo = new PrismaBankingRepository();
const complianceRepo = new PrismaComplianceRepository();

// GET /banking/records?shipId=X&year=YYYY
router.get('/records', async (req: Request, res: Response) => {
    try {
        const { shipId, year } = req.query;
        if (!shipId || !year) {
            return res.status(400).json({ error: 'shipId and year are required' });
        }
        const useCase = new GetBankRecords(bankingRepo);
        const result = await useCase.execute(
            shipId as string,
            parseInt(year as string)
        );
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /banking/bank — bank positive CB
router.post('/bank', async (req: Request, res: Response) => {
    try {
        const { shipId, year, amount } = req.body;
        if (!shipId || !year || amount === undefined) {
            return res
                .status(400)
                .json({ error: 'shipId, year, and amount are required' });
        }
        const useCase = new BankSurplus(bankingRepo, complianceRepo);
        const result = await useCase.execute(shipId, year, amount);
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// POST /banking/apply — apply banked surplus
router.post('/apply', async (req: Request, res: Response) => {
    try {
        const { shipId, year, amount } = req.body;
        if (!shipId || !year || amount === undefined) {
            return res
                .status(400)
                .json({ error: 'shipId, year, and amount are required' });
        }
        const useCase = new ApplyBanked(bankingRepo, complianceRepo);
        const result = await useCase.execute(shipId, year, amount);
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
