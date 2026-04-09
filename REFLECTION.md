# Reflection — AI Agent Usage in FuelEU Maritime Project

## What I Learned

Working with AI agents on a structured, regulation-driven project revealed that **the quality of the output is directly proportional to the specificity of the input**. When I provided the agent with the exact FuelEU Maritime formulas, database schema, and hexagonal architecture requirements upfront, it produced clean, well-separated code that closely matched the specification.

The most valuable insight was that AI agents excel at **pattern replication**. Once I established the hexagonal architecture pattern with the first domain entity and its corresponding port, use-case, repository, and HTTP adapter, the agent consistently reproduced the same clean separation for all subsequent modules (compliance, banking, pooling).

## Efficiency Gains vs. Manual Coding

The project involved ~40 source files across backend and frontend. Estimated time comparison:

| Phase | Manual Estimate | With AI Agent | Savings |
|-------|----------------|---------------|---------|
| Architecture setup | 2 hours | 30 min | 75% |
| Domain logic | 3 hours | 45 min | 75% |
| Adapters (DB + HTTP) | 4 hours | 1 hour | 75% |
| Frontend components | 5 hours | 1.5 hours | 70% |
| Unit tests (26 tests) | 2 hours | 20 min | 83% |
| Documentation | 1.5 hours | 15 min | 83% |
| **Total** | **17.5 hours** | **~4.5 hours** | **~74%** |

The biggest gains came from boilerplate-heavy tasks (Express routers, Prisma repositories, TypeScript interfaces) and test generation. The smallest gains were in debugging Node.js version compatibility issues, where the agent initially proposed incompatible versions.

## Improvements for Next Time

1. **Environment constraints first:** I'd specify the exact Node.js version, package versions, and OS constraints at the start to avoid compatibility debugging mid-project.

2. **Integration tests earlier:** I focused on unit tests but should have written integration tests (Supertest) alongside the HTTP adapters to catch endpoint-level issues sooner.

3. **Prompt templates:** Creating reusable prompt templates for "generate a port + adapter + use-case for domain X" would further accelerate the hexagonal architecture pattern.

4. **More iterative UI review:** The UI components were generated in one pass. More frequent visual review cycles with the agent would have caught styling issues earlier.

5. **Database migration strategy:** Using SQLite for local dev was practical, but I'd plan the PostgreSQL migration path from the start for production readiness.
