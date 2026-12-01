from app.algorithms import run_simulation
from app.schemas import ProcessInput, SimulationRequest


def test_ljf_basic_and_tie_breakers():
    request = SimulationRequest(
        algorithm="ljf",
        processes=[
            ProcessInput(id=1, arrival=0, burst=2),
            ProcessInput(id=2, arrival=0, burst=5),
            ProcessInput(id=3, arrival=1, burst=4),
            ProcessInput(id=4, arrival=2, burst=4),
        ],
    )
    response = run_simulation(request)

    # t=0: P2 (burst 5) beats P1 (burst 2) -> [0, 5]
    # t=5: P3 and P4 tie on burst 4; P3 arrived earlier -> [5, 9], then P4 [9, 13], then P1 [13, 15]
    assert [(s.process_id, s.start, s.end) for s in response.timeline] == [
        (2, 0, 5),
        (3, 5, 9),
        (4, 9, 13),
        (1, 13, 15),
    ]
    by_id = {p.id: p for p in response.processes}
    assert by_id[2].completion_time == 5
    assert by_id[3].completion_time == 9
    assert by_id[4].completion_time == 13
    assert by_id[1].completion_time == 15


def test_ljf_with_idle_gap():
    request = SimulationRequest(
        algorithm="ljf",
        processes=[
            ProcessInput(id=1, arrival=2, burst=3),
            ProcessInput(id=2, arrival=8, burst=4),
        ],
    )
    response = run_simulation(request)

    assert [(s.process_id, s.start, s.end) for s in response.timeline] == [
        (None, 0, 2),
        (1, 2, 5),
        (None, 5, 8),
        (2, 8, 12),
    ]
    