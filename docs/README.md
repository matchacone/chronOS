# ChronOS Documentation

Documentation for the ChronOS CPU scheduling visualizer and simulation API.

## Contents

- [Architecture](./architecture.md) — System layout, frontend/backend boundaries, and local development workflow.
- [API Reference](./api.md) — HTTP endpoints, request/response JSON contracts, validation rules, and metrics formulas.
- [Scheduling Algorithms](./algorithms.md) — Conventions, implementation status for all 10 algorithms, and open design decisions.

## Quick Start

### Frontend (Bun + React)

```bash
bun install
bun dev
```

### Backend (Python + FastAPI)

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### Running Backend Tests & Lint

```bash
cd backend
uv run pytest
uv run ruff check .
```
