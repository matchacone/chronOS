from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel

MAX_PROCESSES = 10
MAX_TIME_VALUE = 10_000

ALGORITHM_IDS = (
    "fcfs",
    "sjf",
    "srt",
    "priority",
    "rr",
    "ljf",
    "hrrn",
    "mlq",
    "mlfq",
    "lrtf",
)

AlgorithmId = Literal[
    "fcfs",
    "sjf",
    "srt",
    "priority",
    "rr",
    "ljf",
    "hrrn",
    "mlq",
    "mlfq",
    "lrtf",
]


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )


class ProcessInput(CamelModel):
    id: int = Field(ge=1)
    arrival: int = Field(ge=0, le=MAX_TIME_VALUE)
    burst: int = Field(ge=1, le=MAX_TIME_VALUE)
    priority: int | None = Field(default=None, ge=0, le=MAX_TIME_VALUE)


class SimulationRequest(CamelModel):
    algorithm: AlgorithmId
    time_quantum: int | None = Field(default=None, ge=1, le=MAX_TIME_VALUE)
    preemptive: bool = False
    processes: list[ProcessInput] = Field(min_length=1, max_length=MAX_PROCESSES)

    @model_validator(mode="after")
    def validate_algorithm_requirements(self) -> "SimulationRequest":
        ids = [process.id for process in self.processes]
        if len(ids) != len(set(ids)):
            raise ValueError("Process IDs must be unique.")

        if self.algorithm == "rr" and self.time_quantum is None:
            raise ValueError("Round Robin requires timeQuantum.")

        if self.preemptive and self.algorithm != "priority":
            raise ValueError("preemptive is only supported for Priority Scheduling.")

        with_priority = sum(process.priority is not None for process in self.processes)
        needs_priority = self.algorithm == "priority" or with_priority > 0
        if needs_priority and with_priority < len(self.processes):
            raise ValueError("All processes must specify priority when priority is enabled.")

        return self


class TimelineSegment(CamelModel):
    process_id: int | None
    start: int = Field(ge=0)
    end: int = Field(ge=0)


class ProcessMetrics(CamelModel):
    id: int
    arrival: int
    burst: int
    priority: int | None = None
    start_time: int
    completion_time: int
    turnaround_time: int
    waiting_time: int
    response_time: int


class SimulationSummary(CamelModel):
    avg_turnaround_time: float
    avg_waiting_time: float
    avg_response_time: float
    cpu_utilization: float
    throughput: float
    total_time: int
    context_switches: int


class SimulationResponse(CamelModel):
    algorithm: AlgorithmId
    timeline: list[TimelineSegment]
    processes: list[ProcessMetrics]
    summary: SimulationSummary


class AlgorithmStatus(CamelModel):
    id: AlgorithmId
    implemented: bool
