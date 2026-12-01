from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_srt_preempts_for_shorter_remaining_time() -> None:
    req = SimulationRequest(
        algorithm="srt",
        processes=[
            ProcessInput(id=1, arrival=0, burst=8),
            ProcessInput(id=2, arrival=1, burst=4),
            ProcessInput(id=3, arrival=2, burst=9),
            ProcessInput(id=4, arrival=3, burst=5),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 1),
        (2, 1, 5),
        (4, 5, 10),
        (1, 10, 17),
        (3, 17, 26),
    ]
    assert [p.start_time for p in res.processes] == [0, 1, 17, 5]
    assert [p.completion_time for p in res.processes] == [17, 5, 26, 10]
    assert [p.turnaround_time for p in res.processes] == [17, 4, 24, 7]
    assert [p.waiting_time for p in res.processes] == [9, 0, 15, 2]
    assert [p.response_time for p in res.processes] == [0, 0, 15, 2]
    assert res.summary.avg_waiting_time == 6.5
    assert res.summary.avg_turnaround_time == 13.0
    assert res.summary.avg_response_time == 4.25
    assert res.summary.total_time == 26
    assert res.summary.cpu_utilization == 1.0
    assert res.summary.context_switches == 4


def test_srt_idle_gaps_and_tie_breaking() -> None:
    req = SimulationRequest(
        algorithm="srt",
        processes=[
            ProcessInput(id=1, arrival=2, burst=5),
            ProcessInput(id=2, arrival=4, burst=3),
            ProcessInput(id=4, arrival=12, burst=2),
            ProcessInput(id=3, arrival=12, burst=2),
        ],
    )

    res = run_simulation(req)

    # At t=4, P1 has remaining=3 and P2 arrives with burst=3; P1 keeps CPU via earlier arrival.
    # At t=12, P3 and P4 tie on remaining and arrival; lower ID (P3) runs first.
    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (None, 0, 2),
        (1, 2, 7),
        (2, 7, 10),
        (None, 10, 12),
        (3, 12, 14),
        (4, 14, 16),
    ]
    assert res.summary.total_time == 16
    assert res.summary.cpu_utilization == 0.75
    assert res.summary.context_switches == 3


def test_srt_nested_preemptions() -> None:
    req = SimulationRequest(
        algorithm="srt",
        processes=[
            ProcessInput(id=1, arrival=0, burst=10),
            ProcessInput(id=2, arrival=1, burst=4),
            ProcessInput(id=3, arrival=2, burst=1),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 1),
        (2, 1, 2),
        (3, 2, 3),
        (2, 3, 6),
        (1, 6, 15),
    ]
    assert res.summary.context_switches == 4
