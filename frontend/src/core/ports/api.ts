// Outbound port interfaces — API contracts

import {
    Route,
    ComparisonResult,
    ComplianceBalance,
    AdjustedCB,
    BankResult,
    BankEntry,
    Pool,
    CreatePoolInput,
} from '../domain/types';

export interface RouteApi {
    getAll(): Promise<Route[]>;
    setBaseline(routeId: string): Promise<Route>;
    getComparison(): Promise<ComparisonResult>;
}

export interface ComplianceApi {
    getCB(shipId: string, year: number): Promise<ComplianceBalance>;
    getAdjustedCB(shipId: string, year: number): Promise<AdjustedCB>;
}

export interface BankingApi {
    getRecords(shipId: string, year: number): Promise<BankEntry[]>;
    bank(shipId: string, year: number, amount: number): Promise<BankResult>;
    apply(shipId: string, year: number, amount: number): Promise<BankResult>;
}

export interface PoolApi {
    create(input: CreatePoolInput): Promise<Pool>;
}
