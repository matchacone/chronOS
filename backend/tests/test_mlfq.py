from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_mlfq_demotes_across_three_queues() -> None:
    req = SimulationRequest(
        algorithm="mlfq",
        processes=[
            ProcessInput(id=1, arrival=0, burst=10),
            ProcessInput(id=2, arrival=0, burst=5),
            ProcessInput(id=3, arrival=0, burst=3),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 2),
        (2, 2, 4),
        (3, 4, 6),
        (1, 6, 10),
        (2, 10, 13),
        (3, 13, 14),
        (1, 14, 18),
    ]
    assert [process.completion_time for process in res.processes] == [18, 13, 14]
    assert [process.waiting_time for process in res.processes] == [8, 8, 11]
    assert res.summary.avg_waiting_time == 9.0
    assert res.summary.avg_turnaround_time == 15.0
    assert res.summary.total_time == 18


def test_mlfq_accepts_custom_base_quantum() -> None:
    req = SimulationRequest(
        algorithm="mlfq",
        timeQuantum=1,
        processes=[
            ProcessInput(id=1, arrival=0, burst=5),
            ProcessInput(id=2, arrival=0, burst=3),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 1),
        (2, 1, 2),
        (1, 2, 4),
        (2, 4, 6),
        (1, 6, 8),
    ]
    assert res.summary.context_switches == 4


def test_mlfq_includes_idle_gap_and_new_arrival() -> None:
    req = SimulationRequest(
        algorithm="mlfq",
        processes=[
            ProcessInput(id=1, arrival=2, burst=6),
            ProcessInput(id=2, arrival=3, burst=2),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (None, 0, 2),
        (1, 2, 4),
        (2, 4, 6),
        (1, 6, 10),
    ]
    assert [process.start_time for process in res.processes] == [2, 4]
    assert [process.completion_time for process in res.processes] == [10, 6]
    assert [process.turnaround_time for process in res.processes] == [8, 3]
    assert [process.waiting_time for process in res.processes] == [2, 1]
    assert res.summary.cpu_utilization == 0.8


def test_mlfq_short_process_finishes_in_top_queue() -> None:
    req = SimulationRequest(
        algorithm="mlfq",
        processes=[
            ProcessInput(id=1, arrival=0, burst=1),
            ProcessInput(id=2, arrival=0, burst=2),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 1),
        (2, 1, 3),
    ]
    assert [process.response_time for process in res.processes] == [0, 1]


def test_mlfq_new_arrival_preempts_demoted_process() -> None:
    req = SimulationRequest(
        algorithm="mlfq",
        timeQuantum=2,
        processes=[
            ProcessInput(id=1, arrival=0, burst=8),
            ProcessInput(id=2, arrival=3, burst=2),
        ],
    )

    res = run_simulation(req)

    assert [(segment.process_id, segment.start, segment.end) for segment in res.timeline] == [
        (1, 0, 3),
        (2, 3, 5),
        (1, 5, 10),
    ]