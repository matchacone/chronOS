from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_fcfs_basic_order_and_metrics() -> None:
    req = SimulationRequest(
        algorithm="fcfs",
        processes=[
            ProcessInput(id=1, arrival=0, burst=4),
            ProcessInput(id=2, arrival=1, burst=3),
            ProcessInput(id=3, arrival=2, burst=1),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 4),
        (2, 4, 7),
        (3, 7, 8),
    ]
    assert [p.completion_time for p in res.processes] == [4, 7, 8]
    assert [p.turnaround_time for p in res.processes] == [4, 6, 6]
    assert [p.waiting_time for p in res.processes] == [0, 3, 5]
    assert [p.response_time for p in res.processes] == [0, 3, 5]
    assert res.summary.total_time == 8
    assert res.summary.cpu_utilization == 1.0
    assert res.summary.context_switches == 2


def test_fcfs_idle_gaps_and_tie_breaking() -> None:
    req = SimulationRequest(
        algorithm="fcfs",
        processes=[
            ProcessInput(id=2, arrival=2, burst=2),
            ProcessInput(id=1, arrival=2, burst=3),
            ProcessInput(id=3, arrival=10, burst=2),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (None, 0, 2),
        (1, 2, 5),
        (2, 5, 7),
        (None, 7, 10),
        (3, 10, 12),
    ]
    assert res.summary.total_time == 12
    assert res.summary.cpu_utilization == round(7 / 12, 4)
    assert res.summary.context_switches == 2
