// Infrastructure adapter — Axios-based API client

import axios from 'axios';
import {
    Route,
    ComparisonResult,
    ComplianceBalance,
    AdjustedCB,
    BankResult,
    BankEntry,
    Pool,
    CreatePoolInput,
} from '../../core/domain/types';
import { RouteApi, ComplianceApi, BankingApi, PoolApi } from '../../core/ports/api';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const api = axios.create({ baseURL: API_BASE });

export const routeApi: RouteApi = {
    async getAll(): Promise<Route[]> {
        const { data } = await api.get('/routes');
        return data;
    },
    async setBaseline(routeId: string): Promise<Route> {
        const { data } = await api.post(`/routes/${routeId}/baseline`);
        return data;
    },
    async getComparison(): Promise<ComparisonResult> {
        const { data } = await api.get('/routes/comparison');
        return data;
    },
};

export const complianceApi: ComplianceApi = {
    async getCB(shipId: string, year: number): Promise<ComplianceBalance> {
        const { data } = await api.get('/compliance/cb', { params: { shipId, year } });
        return data;
    },
    async getAdjustedCB(shipId: string, year: number): Promise<AdjustedCB> {
        const { data } = await api.get('/compliance/adjusted-cb', { params: { shipId, year } });
        return data;
    },
};

export const bankingApi: BankingApi = {
    async getRecords(shipId: string, year: number): Promise<BankEntry[]> {
        const { data } = await api.get('/banking/records', { params: { shipId, year } });
        return data;
    },
    async bank(shipId: string, year: number, amount: number): Promise<BankResult> {
        const { data } = await api.post('/banking/bank', { shipId, year, amount });
        return data;
    },
    async apply(shipId: string, year: number, amount: number): Promise<BankResult> {
        const { data } = await api.post('/banking/apply', { shipId, year, amount });
        return data;
    },
};

export const poolApi: PoolApi = {
    async create(input: CreatePoolInput): Promise<Pool> {
        const { data } = await api.post('/pools', input);
        return data;
    },
};
