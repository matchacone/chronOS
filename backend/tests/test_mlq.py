from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_mlq_uses_default_priority_bands_and_fcfs() -> None:
    req = SimulationRequest(
        algorithm="mlq",
        processes=[
            ProcessInput(id=1, arrival=0, burst=4, priority=1),
            ProcessInput(id=2, arrival=0, burst=3, priority=4),
            ProcessInput(id=3, arrival=0, burst=2, priority=8),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 4),
        (2, 4, 7),
        (3, 7, 9),
    ]
    assert [process.completion_time for process in res.processes] == [4, 7, 9]
    assert [process.waiting_time for process in res.processes] == [0, 4, 7]
    assert res.summary.context_switches == 2


def test_mlq_uses_custom_priority_bands() -> None:
    req = SimulationRequest(
        algorithm="mlq",
        mlqBand1=0,
        mlqBand2=3,
        processes=[
            ProcessInput(id=1, arrival=0, burst=2, priority=0),
            ProcessInput(id=2, arrival=0, burst=2, priority=2),
            ProcessInput(id=3, arrival=0, burst=2, priority=4),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 2),
        (2, 2, 4),
        (3, 4, 6),
    ]


def test_mlq_supports_rr_in_one_queue() -> None:
    req = SimulationRequest(
        algorithm="mlq",
        timeQuantum=2,
        mlqQueuePolicies=["rr", "fcfs", "fcfs"],
        processes=[
            ProcessInput(id=1, arrival=0, burst=5, priority=1),
            ProcessInput(id=2, arrival=0, burst=3, priority=2),
            ProcessInput(id=3, arrival=0, burst=2, priority=6),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 2),
        (2, 2, 4),
        (1, 4, 6),
        (2, 6, 7),
        (1, 7, 8),
        (3, 8, 10),
    ]
    assert [process.completion_time for process in res.processes] == [8, 7, 10]


def test_mlq_includes_idle_gaps() -> None:
    req = SimulationRequest(
        algorithm="mlq",
        processes=[
            ProcessInput(id=1, arrival=3, burst=2, priority=0),
            ProcessInput(id=2, arrival=8, burst=1, priority=6),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (None, 0, 3),
        (1, 3, 5),
        (None, 5, 8),
        (2, 8, 9),
    ]


def test_mlq_higher_queue_arrival_preempts_lower_queue() -> None:
    req = SimulationRequest(
        algorithm="mlq",
        processes=[
            ProcessInput(id=1, arrival=0, burst=6, priority=6),
            ProcessInput(id=2, arrival=2, burst=2, priority=1),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 2),
        (2, 2, 4),
        (1, 4, 8),
    ]