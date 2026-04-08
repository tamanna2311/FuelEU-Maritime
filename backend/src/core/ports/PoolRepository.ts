// Pool repository port (outbound)
import { PoolEntity, PoolMemberEntity } from '../domain/Pool';

export interface PoolRepository {
    create(year: number, members: PoolMemberEntity[]): Promise<PoolEntity>;
    findById(id: number): Promise<PoolEntity | null>;
}
