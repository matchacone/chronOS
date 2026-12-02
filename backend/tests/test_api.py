from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_algorithms() -> None:
    response = client.get("/api/algorithms")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload) == 10
    implemented = {item["id"] for item in payload if item["implemented"]}
    assert {"fcfs", "sjf", "srt", "priority", "ljf", "lrtf", "mlq", "mlfq"}.issubset(implemented)


def test_simulate_fcfs_camel_case_contract() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "fcfs",
            "processes": [
                {"id": 1, "arrival": 0, "burst": 5},
                {"id": 2, "arrival": 2, "burst": 3},
            ],
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["algorithm"] == "fcfs"
    assert data["timeline"] == [
        {"processId": 1, "start": 0, "end": 5},
        {"processId": 2, "start": 5, "end": 8},
    ]
    assert data["processes"][0]["completionTime"] == 5
    assert data["summary"]["avgWaitingTime"] == 1.5
    assert data["summary"]["totalTime"] == 8


def test_simulate_unimplemented_returns_501() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "unknown",
            "processes": [{"id": 1, "arrival": 0, "burst": 3}],
        },
    )
    assert response.status_code == 422


def test_simulate_mlq_with_custom_bands() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "mlq",
            "mlqBand1": 1,
            "mlqBand2": 4,
            "mlqQueuePolicies": ["fcfs", "fcfs", "fcfs"],
            "processes": [
                {"id": 1, "arrival": 0, "burst": 2, "priority": 1},
                {"id": 2, "arrival": 0, "burst": 3, "priority": 5},
            ],
        },
    )
    assert response.status_code == 200


def test_simulate_mlfq() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "mlfq",
            "processes": [
                {"id": 1, "arrival": 0, "burst": 5},
                {"id": 2, "arrival": 1, "burst": 2},
            ],
        },
    )
    assert response.status_code == 200


def test_validation_rejects_rr_without_time_quantum() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "rr",
            "processes": [{"id": 1, "arrival": 0, "burst": 4}],
        },
    )
    assert response.status_code == 422


def test_simulate_priority_preemptive_flag() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "priority",
            "preemptive": True,
            "processes": [
                {"id": 1, "arrival": 0, "burst": 4, "priority": 2},
                {"id": 2, "arrival": 1, "burst": 2, "priority": 1},
            ],
        },
    )
    assert response.status_code == 200
    assert response.json()["timeline"] == [
        {"processId": 1, "start": 0, "end": 1},
        {"processId": 2, "start": 1, "end": 3},
        {"processId": 1, "start": 3, "end": 6},
    ]


def test_validation_rejects_preemptive_for_other_algorithms() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "fcfs",
            "preemptive": True,
            "processes": [{"id": 1, "arrival": 0, "burst": 3}],
        },
    )
    assert response.status_code == 422


def test_validation_rejects_partial_priorities() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "fcfs",
            "processes": [
                {"id": 1, "arrival": 0, "burst": 4, "priority": 1},
                {"id": 2, "arrival": 1, "burst": 3},
            ],
        },
    )
    assert response.status_code == 422


def test_validation_rejects_priority_algorithm_without_priority() -> None:
    response = client.post(
        "/api/simulate",
        json={
            "algorithm": "priority",
            "processes": [{"id": 1, "arrival": 0, "burst": 4}],
        },
    )
    assert response.status_code == 422
