import pytest
import analytics
import database
from fastapi.testclient import TestClient
import main

@pytest.fixture(autouse=True)
def setup_test_database(monkeypatch, tmp_path):
    file_path = tmp_path / "test_golf.db"
    monkeypatch.setattr(database, "DATABASE_PATH", file_path)

@pytest.fixture
def client(setup_test_database):
    with TestClient(main.app) as test_client:
            yield test_client

@pytest.fixture
def sample_rounds():
     return [
                {
                    "date": "2026-11-27",
                    "course_name": "Congressional",
                    "par": 72,
                    "score": 72,
                    "putts": 30,
                    "fairway_hit": 9,
                    "fairways_possible": 14,
                    "gir": 13,
                    "penalty_strokes": 1
                },
                {
                    "date": "2026-11-25",
                    "course_name": "UMD",
                    "par": 71,
                    "score": 69,
                    "putts": 28,
                    "fairway_hit": 10,
                    "fairways_possible": 14,
                    "gir": 13,
                    "penalty_strokes": 0
                },
                {
                    "date": "2026-11-26",
                    "course_name": "UMD",
                    "par": 71,
                    "score": 75,
                    "putts": 32,
                    "fairway_hit": 8,
                    "fairways_possible": 14,
                    "gir": 10,
                    "penalty_strokes": 2
                },
                {
                    "date": "2026-11-30",
                    "course_name": "UMD",
                    "par": 71,
                    "score": 68,
                    "putts": 27,
                    "fairway_hit": 11,
                    "fairways_possible": 14,
                    "gir": 15,
                    "penalty_strokes": 0
                },
                {
                    "date": "2026-11-28",
                    "course_name": "Congressional",
                    "par": 72,
                    "score": 74,
                    "putts": 33,
                    "fairway_hit": 6,
                    "fairways_possible": 12,
                    "gir": 11,
                    "penalty_strokes": 1
                },
                {
                    "date": "2026-11-29",
                    "course_name": "UMD",
                    "par": 71,
                    "score": 70,
                    "putts": 29,
                    "fairway_hit": 12,
                    "fairways_possible": 14,
                    "gir": 14,
                    "penalty_strokes": 0
                }
            ]

@pytest.fixture
def seeded_rounds(sample_rounds, client):
    for r in sample_rounds:
        response = client.post("/api/v1/rounds", json=r)
        assert response.status_code == 201

@pytest.mark.parametrize("scores, index, window, expected",
          [
               ([72], 0, 5, 72.0),
               ([75, 70, 72], 1, 5, 72.5),
               ([75, 70, 72], 2, 5, 72.33),
               ([80,75, 70, 68, 72, 69], 5, 5, 70.8),
               ([75, 70, 72], 2, 1, 72.0)
          ]
)
def test_rolling_average(scores, index, window, expected):
    result = analytics.calculate_rolling_average(scores, index, window)
    assert result == pytest.approx(expected)

def test_empty_summary(client):
     response = client.get("/api/v1/analytics/summary")
     result = response.json()
     assert response.status_code == 200
     assert result["round_count"] == 0
     for key, value in result.items():
        if key != "round_count":
            assert value is None

@pytest.mark.parametrize("key, expected",
          [
               ("round_count", 6),
               ("scoring_average", pytest.approx(71.33)),
               ("best_score", 68),
               ("worst_score", 75),
               ("score_range", 7),
               ("average_score_to_par", 0),
               ("average_putts", pytest.approx(29.83)),
               ("average_penalties", pytest.approx(0.67)),
               ("total_gir", 76),
               ("total_fairway_hit", 56),
               ("total_fairways_possible", 82),
               ("gir_percentage", pytest.approx(70.37)),
               ("fairway_percentage", pytest.approx(68.29))
          ]
)
def test_populated_database(key, expected, seeded_rounds, client):
     response = client.get("/api/v1/analytics/summary")
     result = response.json()
     assert response.status_code == 200
     assert result[key] == expected

def test_zero_possible_fairways(client):
    new_round = {  "date": "2026-11-27",
                    "course_name": "Congressional",
                    "par": 72,
                    "score": 72,
                    "putts": 30,
                    "fairway_hit": 0,
                    "fairways_possible": 0,
                    "gir": 13,
                    "penalty_strokes": 1 }
    client.post("/api/v1/rounds", json=new_round)
    response = client.get("/api/v1/analytics/summary")
    assert response.json()["fairway_percentage"] is None

def test_empty_performance_trends(client):
    response = client.get("/api/v1/analytics/trends")
    assert response.status_code == 200
    assert response.json() == []

def test_populated_performance_trends(client, seeded_rounds):
    response = client.get("/api/v1/analytics/trends")
    assert response.status_code == 200
    result = response.json()
    assert len(result) == 6
    round_ids = [r["round_id"] for r in result]
    assert round_ids == [2, 3, 1, 5, 6, 4]
    rolling_averages = [r["rolling_scoring_average"] for r in result]
    assert rolling_averages == [69, 72, 72, 72.5, 72, 71.8]
    cumulative_averages = [r["cumulative_scoring_average"] for r in result]
    assert cumulative_averages == [69, 72, 72, 72.5, 72, 71.33]
    score_to_pars = [r["score_to_par"] for r in result]
    assert score_to_pars == [-2, 4, 0, 2, -1, -3]