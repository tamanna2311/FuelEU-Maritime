// BankSurplus use-case — Article 20: bank positive CB
import { BankEntryEntity, canBank } from '../domain/BankEntry';
import { BankingRepository } from '../ports/BankingRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';

export interface BankResult {
    cbBefore: number;
    applied: number;
    cbAfter: number;
    bankEntry: BankEntryEntity;
}

export class BankSurplus {
    constructor(
        private bankingRepo: BankingRepository,
        private complianceRepo: ComplianceRepository
    ) { }

    async execute(shipId: string, year: number, amount: number): Promise<BankResult> {
        const compliance = await this.complianceRepo.findByShipAndYear(shipId, year);
        if (!compliance) {
            throw new Error(`No compliance data for ship ${shipId} in year ${year}`);
        }

        if (!canBank(compliance.cbGco2eq)) {
            throw new Error('Cannot bank: Compliance Balance is not positive (no surplus)');
        }

        if (amount <= 0 || amount > compliance.cbGco2eq) {
            throw new Error(`Invalid bank amount. Must be between 0 and ${compliance.cbGco2eq}`);
        }

        const bankEntry = await this.bankingRepo.create({
            shipId,
            year,
            amountGco2eq: amount,
        });

        return {
            cbBefore: compliance.cbGco2eq,
            applied: amount,
            cbAfter: compliance.cbGco2eq - amount,
            bankEntry,
        };
    }
}
