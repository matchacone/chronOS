from collections.abc import Callable

from app.algorithms.fcfs import simulate_fcfs
from app.algorithms.hrrn import simulate_hrrn
from app.algorithms.ljf import simulate_ljf
from app.algorithms.lrtf import simulate_lrtf
from app.algorithms.mlfq import simulate_mlfq
from app.algorithms.mlq import simulate_mlq
from app.algorithms.priority import simulate_priority
from app.algorithms.rr import simulate_rr
from app.algorithms.sjf import simulate_sjf
from app.algorithms.srt import simulate_srt
from app.metrics import build_simulation_response
from app.schemas import AlgorithmId, SimulationRequest, SimulationResponse, TimelineSegment

SchedulerFn = Callable[[SimulationRequest], list[TimelineSegment]]


class AlgorithmNotImplementedError(NotImplementedError):
    def __init__(self, algorithm: AlgorithmId) -> None:
        self.algorithm = algorithm
        super().__init__(f"Algorithm '{algorithm}' is not implemented yet.")


SCHEDULERS: dict[AlgorithmId, SchedulerFn] = {
    "fcfs": simulate_fcfs,
    "sjf": simulate_sjf,
    "srt": simulate_srt,
    "priority": simulate_priority,
    "ljf": simulate_ljf,
    "lrtf": simulate_lrtf,
    "hrrn": simulate_hrrn,
    "rr": simulate_rr,
    "mlfq": simulate_mlfq,
    "mlq": simulate_mlq,
}


def run_simulation(request: SimulationRequest) -> SimulationResponse:
    scheduler = SCHEDULERS.get(request.algorithm)
    if scheduler is None:
        raise AlgorithmNotImplementedError(request.algorithm)

    timeline = scheduler(request)
    return build_simulation_response(request.algorithm, request.processes, timeline)
