# FuelEU Maritime — Compliance Platform

Full-stack implementation of a **Fuel EU Maritime compliance module** per Regulation (EU) 2023/1805.

## Architecture — Hexagonal (Clean Architecture)

Both backend and frontend follow **Ports & Adapters** (hexagonal) architecture:

```
core/
  domain/     → Entities, value objects, pure business logic
  application/→ Use-cases orchestrating domain logic
  ports/      → Interfaces (inbound & outbound contracts)
adapters/
  inbound/    → HTTP handlers (Express) / UI components (React)
  outbound/   → Database (Prisma) / API clients (Axios)
infrastructure/
  db/         → Prisma client, migrations, seeds
  server/     → Express app setup
```

**Key rule:** Core depends on nothing. Adapters depend on core. Frameworks live only in adapters/infrastructure.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + TypeScript + Express |
| Database | SQLite (via Prisma ORM) |
| Frontend | React + TypeScript + Vite |
| Styling | TailwindCSS v3 |
| Charts | Recharts |
| Testing | Jest (backend), Vitest (frontend) |

## Setup & Run

### Prerequisites
- Node.js ≥ 20.x
- npm

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev     # Starts on http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev     # Starts on http://localhost:5173
```

### Environment Variables

**Backend** (`.env`):
```
DATABASE_URL="file:./dev.db"
PORT=3001
```

**Frontend** (`.env`):
```
VITE_API_URL=http://localhost:3001
```

## Running Tests

```bash
# Backend — 26 unit tests
cd backend && npm test

# Frontend
cd frontend && npm test
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/routes` | All routes |
| POST | `/routes/:routeId/baseline` | Set baseline route |
| GET | `/routes/comparison` | Baseline vs others |
| GET | `/compliance/cb?shipId&year` | Compute CB |
| GET | `/compliance/adjusted-cb?shipId&year` | CB after banking |
| GET | `/banking/records?shipId&year` | Bank records |
| POST | `/banking/bank` | Bank positive CB |
| POST | `/banking/apply` | Apply banked surplus |
| POST | `/pools` | Create pool |

## Core Formulas

- **Target Intensity (2025)** = 89.3368 gCO₂e/MJ
- **Energy in scope** = fuelConsumption × 41,000 MJ/t
- **Compliance Balance** = (Target − Actual) × Energy in scope
- Positive CB → Surplus; Negative → Deficit

## Dashboard Tabs

1. **Routes** — Data table with filters (vessel/fuel/year) and "Set Baseline" action
2. **Compare** — Bar chart + table comparing routes against baseline with compliance flags
3. **Banking** — Article 20: compute CB, bank surplus, apply banked amounts
4. **Pooling** — Article 21: select ships, validate pool sum ≥ 0, greedy allocation
