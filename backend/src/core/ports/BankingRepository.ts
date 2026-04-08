// Banking repository port (outbound)
import { BankEntryEntity } from '../domain/BankEntry';

export interface BankingRepository {
    findByShipAndYear(shipId: string, year: number): Promise<BankEntryEntity[]>;
    getTotalBanked(shipId: string, year: number): Promise<number>;
    create(entry: Omit<BankEntryEntity, 'id' | 'createdAt'>): Promise<BankEntryEntity>;
}
