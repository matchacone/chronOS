from fastapi import FastAPI, HTTPException

from app.algorithms import SCHEDULERS, AlgorithmNotImplementedError, run_simulation
from app.schemas import (
    ALGORITHM_IDS,
    AlgorithmStatus,
    SimulationRequest,
    SimulationResponse,
)

app = FastAPI(
    title="ChronOS Scheduling API",
    version="0.1.0",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/algorithms", response_model=list[AlgorithmStatus])
def list_algorithms() -> list[AlgorithmStatus]:
    return [
        AlgorithmStatus(id=algo_id, implemented=algo_id in SCHEDULERS)
        for algo_id in ALGORITHM_IDS
    ]


@app.post("/api/simulate", response_model=SimulationResponse)
def simulate(request: SimulationRequest) -> SimulationResponse:
    try:
        return run_simulation(request)
    except AlgorithmNotImplementedError as exc:
        raise HTTPException(status_code=501, detail=str(exc)) from exc
