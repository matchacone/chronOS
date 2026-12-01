from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_sjf_selects_shortest_ready_job_non_preemptively() -> None:
    req = SimulationRequest(
        algorithm="sjf",
        processes=[
            ProcessInput(id=1, arrival=0, burst=7),
            ProcessInput(id=2, arrival=2, burst=4),
            ProcessInput(id=3, arrival=4, burst=1),
            ProcessInput(id=4, arrival=5, burst=4),
        ],
    )

    res = run_simulation(req)

    # P1 runs 0..7 (only process at t=0, non-preemptive).
    # At t=7, P2(4), P3(1), P4(4) are ready -> P3 runs 7..8, then P2(arr=2) before P4(arr=5).
    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 7),
        (3, 7, 8),
        (2, 8, 12),
        (4, 12, 16),
    ]
    assert [p.completion_time for p in res.processes] == [7, 12, 8, 16]
    assert [p.waiting_time for p in res.processes] == [0, 6, 3, 7]
    assert res.summary.avg_waiting_time == 4.0
    assert res.summary.total_time == 16
    assert res.summary.context_switches == 3


def test_sjf_idle_gaps_and_tie_breaking() -> None:
    req = SimulationRequest(
        algorithm="sjf",
        processes=[
            ProcessInput(id=3, arrival=2, burst=3),
            ProcessInput(id=1, arrival=2, burst=3),
            ProcessInput(id=2, arrival=10, burst=2),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (None, 0, 2),
        (1, 2, 5),
        (3, 5, 8),
        (None, 8, 10),
        (2, 10, 12),
    ]
    assert res.summary.total_time == 12
    assert res.summary.cpu_utilization == round(8 / 12, 4)
    assert res.summary.context_switches == 2
