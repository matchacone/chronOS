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

MlqQueuePolicy = Literal["fcfs", "rr"]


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
    mlq_band_1: int | None = Field(default=None, ge=0, le=MAX_TIME_VALUE)
    mlq_band_2: int | None = Field(default=None, ge=0, le=MAX_TIME_VALUE)
    mlq_queue_policies: list[MlqQueuePolicy] | None = None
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
        needs_priority = self.algorithm in ("priority", "mlq") or with_priority > 0
        if needs_priority and with_priority < len(self.processes):
            raise ValueError("All processes must specify priority when priority is enabled.")

        if self.algorithm == "mlq":
            band_1 = self.mlq_band_1 if self.mlq_band_1 is not None else 2
            band_2 = self.mlq_band_2 if self.mlq_band_2 is not None else 5
            if band_1 >= band_2:
                raise ValueError("MLQ queue band 1 must be lower than queue band 2.")
            if self.mlq_queue_policies is not None:
                if len(self.mlq_queue_policies) != 3:
                    raise ValueError("MLQ requires one policy for each of three queues.")
                if "rr" in self.mlq_queue_policies and self.time_quantum is None:
                    raise ValueError("MLQ RR queues require timeQuantum.")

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
