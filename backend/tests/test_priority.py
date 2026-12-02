import pytest
from pydantic import ValidationError

from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_priority_orders_by_lowest_number() -> None:
    req = SimulationRequest(
        algorithm="priority",
        processes=[
            ProcessInput(id=1, arrival=0, burst=5, priority=3),
            ProcessInput(id=2, arrival=0, burst=3, priority=1),
            ProcessInput(id=3, arrival=0, burst=8, priority=4),
            ProcessInput(id=4, arrival=0, burst=6, priority=2),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (2, 0, 3),
        (4, 3, 9),
        (1, 9, 14),
        (3, 14, 22),
    ]
    assert [p.start_time for p in res.processes] == [9, 0, 14, 3]
    assert [p.completion_time for p in res.processes] == [14, 3, 22, 9]
    assert [p.waiting_time for p in res.processes] == [9, 0, 14, 3]
    assert res.summary.avg_waiting_time == 6.5
    assert res.summary.avg_turnaround_time == 12.0
    assert res.summary.total_time == 22
    assert res.summary.context_switches == 3


def test_priority_does_not_preempt_running_process() -> None:
    req = SimulationRequest(
        algorithm="priority",
        processes=[
            ProcessInput(id=1, arrival=0, burst=6, priority=3),
            ProcessInput(id=2, arrival=1, burst=2, priority=1),
            ProcessInput(id=3, arrival=2, burst=2, priority=2),
        ],
    )

    res = run_simulation(req)

    # P2 has the best priority but arrives while P1 is running, so it waits.
    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 6),
        (2, 6, 8),
        (3, 8, 10),
    ]
    assert res.summary.context_switches == 2


def test_priority_ties_break_by_arrival_then_id() -> None:
    req = SimulationRequest(
        algorithm="priority",
        processes=[
            ProcessInput(id=1, arrival=0, burst=4, priority=5),
            ProcessInput(id=2, arrival=1, burst=2, priority=2),
            ProcessInput(id=3, arrival=2, burst=2, priority=2),
            ProcessInput(id=4, arrival=1, burst=1, priority=2),
        ],
    )

    res = run_simulation(req)

    # At t=4 all of P2, P3, P4 tie on priority. P2 and P4 arrived first (t=1), lower ID wins.
    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 4),
        (2, 4, 6),
        (4, 6, 7),
        (3, 7, 9),
    ]


def test_priority_idle_gaps() -> None:
    req = SimulationRequest(
        algorithm="priority",
        processes=[
            ProcessInput(id=1, arrival=3, burst=2, priority=1),
            ProcessInput(id=2, arrival=8, burst=1, priority=1),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (None, 0, 3),
        (1, 3, 5),
        (None, 5, 8),
        (2, 8, 9),
    ]
    assert res.summary.total_time == 9
    assert res.summary.cpu_utilization == round(3 / 9, 4)
    assert res.summary.context_switches == 1


def test_priority_requires_priority_on_all_processes() -> None:
    with pytest.raises(ValidationError):
        SimulationRequest(
            algorithm="priority",
            processes=[
                ProcessInput(id=1, arrival=0, burst=3, priority=1),
                ProcessInput(id=2, arrival=0, burst=2),
            ],
        )
