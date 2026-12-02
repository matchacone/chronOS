from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_lrtf_preemption_and_merging():
    request = SimulationRequest(
        algorithm="lrtf",
        processes=[
            ProcessInput(id=1, arrival=0, burst=2),
            ProcessInput(id=2, arrival=0, burst=4),
            ProcessInput(id=3, arrival=1, burst=6),
        ],
    )
    response = run_simulation(request)

    assert response.summary.total_time == 12
    by_id = {p.id: p for p in response.processes}
    assert by_id[1].completion_time == 10
    assert by_id[2].completion_time == 11
    assert by_id[3].completion_time == 12
    assert by_id[1].response_time == 6
    assert by_id[2].response_time == 0
    assert by_id[3].response_time == 0


def test_lrtf_with_idle_gap():
    request = SimulationRequest(
        algorithm="lrtf",
        processes=[
            ProcessInput(id=1, arrival=3, burst=2),
        ],
    )
    response = run_simulation(request)

    assert [(s.process_id, s.start, s.end) for s in response.timeline] == [
        (None, 0, 3),
        (1, 3, 5),
    ]

def test_lrtf_alternates_on_ties():
    request = SimulationRequest(
        algorithm="lrtf",
        processes=[
            ProcessInput(id=1, arrival=0, burst=4),
            ProcessInput(id=2, arrival=1, burst=2),
        ],
    )
    response = run_simulation(request)

    # t=2 and t=4: remaining times tie, so earlier arrival (P1) wins.
    assert [(s.process_id, s.start, s.end) for s in response.timeline] == [
        (1, 0, 3),
        (2, 3, 4),
        (1, 4, 5),
        (2, 5, 6),
    ]
    assert response.summary.context_switches == 3