// Express server setup
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routeRoutes from '../../adapters/inbound/http/routeRoutes';
import complianceRoutes from '../../adapters/inbound/http/complianceRoutes';
import bankingRoutes from '../../adapters/inbound/http/bankingRoutes';
import poolRoutes from '../../adapters/inbound/http/poolRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/routes', routeRoutes);
app.use('/compliance', complianceRoutes);
app.use('/banking', bankingRoutes);
app.use('/pools', poolRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`🚀 FuelEU Maritime API running on http://localhost:${PORT}`);
});

export default app;
