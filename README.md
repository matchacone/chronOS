# ChronOS

ChronOS is a React and FastAPI CPU scheduling simulator for visualizing scheduling algorithms, Gantt timelines, process metrics, and algorithm comparisons.

## Stack

- React 19 and Tailwind CSS
- Bun development and static server
- Python FastAPI scheduling API
- Pydantic request/response models
- pytest and Ruff

## Run locally

Install frontend dependencies:

```bash
bun install
```

Start the FastAPI backend:

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

In a second terminal, start the Bun server:

```bash
bun dev
```

Open `http://localhost:3000`.

## Validation and build

```bash
bun run typecheck
bun run build
cd backend
uv run pytest
uv run ruff check .
```

## API

`POST /api/simulate` accepts a scheduling request and returns the merged Gantt timeline, process metrics, and summary values.

See [docs/architecture.md](docs/architecture.md), [docs/api.md](docs/api.md), and [docs/algorithms.md](docs/algorithms.md) for project details.
