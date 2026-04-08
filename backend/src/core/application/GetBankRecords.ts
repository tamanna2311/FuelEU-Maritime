// GetBankRecords use-case
import { BankEntryEntity } from '../domain/BankEntry';
import { BankingRepository } from '../ports/BankingRepository';

export class GetBankRecords {
    constructor(private bankingRepo: BankingRepository) { }

    async execute(shipId: string, year: number): Promise<BankEntryEntity[]> {
        return this.bankingRepo.findByShipAndYear(shipId, year);
    }
}
