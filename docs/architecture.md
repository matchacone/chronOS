# Architecture

ChronOS is organized as a monorepo with a Bun + React frontend and a Python FastAPI backend.

## Repository Layout

```text
chronOS/
├── src/                    # Bun + React 19 + Tailwind v4 frontend
│   ├── index.ts            # Bun server (serves SPA + future /api/* proxy)
│   ├── algorithms.ts       # Canonical list of 10 algorithm IDs and metadata
│   ├── pages/              # Page entrypoints (e.g., SimulatorPage)
│   └── simulator/          # Zod input schema and simulation form state
├── backend/                # Python FastAPI simulation service (uv-managed)
│   ├── pyproject.toml
│   ├── app/
│   │   ├── main.py         # FastAPI routes
│   │   ├── schemas.py      # Pydantic request/response models (camelCase JSON)
│   │   ├── metrics.py      # Shared timeline normalization and metrics calculator
│   │   └── algorithms/     # Pure scheduler functions, one module per algorithm
│   └── tests/              # pytest unit and API contract tests
├── docs/                   # Markdown project documentation
└── openspec/               # Spec-driven change proposals and delta specs
```

## Design Boundaries

1. **Pure algorithm modules (`backend/app/algorithms/`):** Each scheduling algorithm is implemented as a standalone function taking a `SimulationRequest` and returning a `list[TimelineSegment]`. FastAPI routing and metrics computation stay outside individual algorithm files.
2. **Single metrics source (`backend/app/metrics.py`):** Per-process timings (`startTime`, `completionTime`, `turnaroundTime`, `waitingTime`, `responseTime`) and summary aggregates are computed in one place from the merged timeline so all 10 algorithms stay mathematically consistent.
3. **Contract parity (Zod ↔ Pydantic):** `src/simulator/schema.ts` validates inputs in the browser before submission; `backend/app/schemas.py` enforces the same rules (plus upper bounds and unique IDs) on the server. JSON payloads use `camelCase` on the wire while Python internals use `snake_case`.

## Frontend ↔ Backend Integration (Planned)

- **Recommended path:** Proxy `/api/*` from `src/index.ts` to the FastAPI server (`BACKEND_URL`, defaulting to `http://127.0.0.1:8000`) so browser requests hit same-origin `/api/simulate` without CORS setup in development.
- **Alternative (static frontend deploy):** Point the frontend to `BUN_PUBLIC_API_URL` and enable `CORSMiddleware` in `backend/app/main.py`.
