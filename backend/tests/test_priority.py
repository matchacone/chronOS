import pytest
from pydantic import ValidationError

from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest

MIXED_ARRIVALS = [
    ProcessInput(id=1, arrival=0, burst=5, priority=3),
    ProcessInput(id=2, arrival=1, burst=3, priority=1),
    ProcessInput(id=3, arrival=2, burst=8, priority=4),
    ProcessInput(id=4, arrival=3, burst=2, priority=2),
]


def test_priority_textbook_all_arrive_at_zero() -> None:
    req = SimulationRequest(
        algorithm="priority",
        processes=[
            ProcessInput(id=1, arrival=0, burst=10, priority=3),
            ProcessInput(id=2, arrival=0, burst=1, priority=1),
            ProcessInput(id=3, arrival=0, burst=2, priority=4),
            ProcessInput(id=4, arrival=0, burst=1, priority=5),
            ProcessInput(id=5, arrival=0, burst=5, priority=2),
        ],
    )

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (2, 0, 1),
        (5, 1, 6),
        (1, 6, 16),
        (3, 16, 18),
        (4, 18, 19),
    ]
    assert [p.completion_time for p in res.processes] == [16, 1, 18, 19, 6]
    assert [p.waiting_time for p in res.processes] == [6, 0, 16, 18, 1]
    assert res.summary.avg_waiting_time == 8.2
    assert res.summary.avg_turnaround_time == 12.0
    assert res.summary.total_time == 19
    assert res.summary.context_switches == 4


def test_priority_non_preemptive_lets_running_process_finish() -> None:
    req = SimulationRequest(algorithm="priority", processes=MIXED_ARRIVALS)

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 5),
        (2, 5, 8),
        (4, 8, 10),
        (3, 10, 18),
    ]
    assert [p.completion_time for p in res.processes] == [5, 8, 18, 10]
    assert [p.turnaround_time for p in res.processes] == [5, 7, 16, 7]
    assert [p.waiting_time for p in res.processes] == [0, 4, 8, 5]
    assert [p.response_time for p in res.processes] == [0, 4, 8, 5]
    assert res.summary.avg_waiting_time == 4.25
    assert res.summary.avg_turnaround_time == 8.75
    assert res.summary.context_switches == 3


def test_priority_preemptive_switches_on_better_arrival() -> None:
    req = SimulationRequest(algorithm="priority", preemptive=True, processes=MIXED_ARRIVALS)

    res = run_simulation(req)

    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 1),
        (2, 1, 4),
        (4, 4, 6),
        (1, 6, 10),
        (3, 10, 18),
    ]
    assert [p.start_time for p in res.processes] == [0, 1, 10, 4]
    assert [p.completion_time for p in res.processes] == [10, 4, 18, 6]
    assert [p.turnaround_time for p in res.processes] == [10, 3, 16, 3]
    assert [p.waiting_time for p in res.processes] == [5, 0, 8, 1]
    assert [p.response_time for p in res.processes] == [0, 0, 8, 1]
    assert res.summary.avg_waiting_time == 3.5
    assert res.summary.avg_turnaround_time == 8.0
    assert res.summary.avg_response_time == 2.25
    assert res.summary.total_time == 18
    assert res.summary.context_switches == 4


def test_priority_preemptive_equal_priority_does_not_preempt() -> None:
    req = SimulationRequest(
        algorithm="priority",
        preemptive=True,
        processes=[
            ProcessInput(id=1, arrival=0, burst=4, priority=2),
            ProcessInput(id=2, arrival=1, burst=2, priority=2),
            ProcessInput(id=4, arrival=8, burst=1, priority=1),
            ProcessInput(id=3, arrival=8, burst=1, priority=1),
        ],
    )

    res = run_simulation(req)

    # P2 arrives at t=1 with the same priority as P1, so P1 keeps the CPU.
    # At t=8, P3 and P4 tie on priority and arrival; lower ID (P3) runs first.
    assert [(s.process_id, s.start, s.end) for s in res.timeline] == [
        (1, 0, 4),
        (2, 4, 6),
        (None, 6, 8),
        (3, 8, 9),
        (4, 9, 10),
    ]
    assert res.summary.total_time == 10
    assert res.summary.cpu_utilization == 0.8
    assert res.summary.context_switches == 3


def test_priority_modes_match_when_nothing_better_arrives() -> None:
    processes = [
        ProcessInput(id=1, arrival=0, burst=3, priority=1),
        ProcessInput(id=2, arrival=1, burst=2, priority=2),
        ProcessInput(id=3, arrival=2, burst=1, priority=3),
    ]

    non_preemptive = run_simulation(SimulationRequest(algorithm="priority", processes=processes))
    preemptive = run_simulation(
        SimulationRequest(algorithm="priority", preemptive=True, processes=processes)
    )

    assert non_preemptive.timeline == preemptive.timeline
    assert [(s.process_id, s.start, s.end) for s in preemptive.timeline] == [
        (1, 0, 3),
        (2, 3, 5),
        (3, 5, 6),
    ]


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
