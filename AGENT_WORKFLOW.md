# AI Agent Workflow Log

## Agents Used

| Agent | Role | Platform |
|-------|------|----------|
| Antigravity (Claude-based) | Primary code generation, architecture design, full-stack implementation | VS Code Extension |

## Prompts & Outputs

### Example 1: Domain Entity Generation

**Prompt:** "Create domain entities for Route, ComplianceBalance, BankEntry, and Pool following hexagonal architecture with pure domain logic and no framework dependencies."

**Output:** Generated four domain files with TypeScript interfaces and pure functions:
- `Route.ts` — `computePercentDiff()` and `isCompliant()` functions
- `ComplianceBalance.ts` — `computeComplianceBalance()` with the CB formula
- `BankEntry.ts` — `canBank()` and `canApply()` validation functions
- `Pool.ts` — `validatePoolSum()` and `allocatePool()` greedy algorithm

**Validation:** Verified all functions are pure (no side effects), use correct formulas from the spec, and have no framework imports.

### Example 2: Greedy Pool Allocation Algorithm

**Prompt:** "Implement the greedy allocation algorithm for Article 21 pooling: sort members descending by CB, transfer surplus to deficit ships, ensure surplus ships don't go negative and deficit ships don't exit worse."

**Output:** Generated `allocatePool()` function with nested loop approach.

**Refinement:** Added post-condition validation in the `CreatePool` use-case to verify:
- Deficit ships don't exit worse than their initial CB
- Surplus ships don't exit negative

### Example 3: Full React Dashboard

**Prompt:** "Create 4 React tab components for Routes, Compare, Banking, and Pooling tabs with TailwindCSS dark theme, following the spec requirements."

**Output:** Generated all 4 tab components with:
- Data fetching via API client (infrastructure adapter)
- Error handling and loading states
- Recharts bar chart for comparison visualization
- Pool sum validation (red/green indicator)

## Validation / Corrections

1. **Formula verification:** Manually calculated CB for R001 (Container, HFO, 91.0 gCO₂e/MJ, 5000t):
   - CB = (89.3368 - 91.0) × 5000 × 41000 = -1.6632 × 205,000,000 = -340,956,000 gCO₂eq (deficit ✓)
2. **Unit tests:** Wrote 26 tests covering all domain functions — all pass
3. **Architecture compliance:** Verified no React imports in core/, no Prisma imports in domain/
4. **Node version compatibility:** Had to use Prisma 5.22.0 (not latest) due to Node 20.11.0 constraint

## Observations

### Where agent saved time
- **Boilerplate generation:** Express routers, Prisma repository implementations, TypeScript interfaces — ~70% time savings
- **Consistent patterns:** Once the hexagonal pattern was established, all subsequent layers followed automatically
- **Test generation:** Unit tests for all domain functions generated in one pass

### Where it needed correction
- **Node.js version compatibility:** Agent initially tried latest Prisma/Vite which required Node 20.19+ — had to downgrade
- **Prisma schema:** Required explicit version pinning to 5.22.0

### How tools were combined
- Used agent for architecture design → code generation → test writing in a structured pipeline
- Each layer was built sequentially: domain → ports → application → adapters → infrastructure

## Best Practices Followed

1. **Domain-first development:** Core business logic written and tested before any framework code
2. **Port interfaces first:** Defined contracts before implementations
3. **Incremental verification:** Ran tests after each major layer was complete
4. **Dependency inversion:** Core knows nothing about Express, Prisma, or React
5. **Pure functions for testability:** All domain logic is side-effect free
