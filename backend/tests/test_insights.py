from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

import database
import insights
import main
from schemas import RoundResponse


def make_round(i, **changes):
    par = 72 - i
    values = dict(id=i + 1, date=date(2026, 1, 1) + timedelta(days=i),
                  course_name="Test", par=par, score=par + i, putts=25 + i,
                  gir=18 - i, fairway_hit=14 - i, fairways_possible=14, penalty_strokes=i)
    return RoundResponse(**(values | changes))


@pytest.mark.parametrize("count", [0, 9])
def test_too_few_rounds(count):
    result = insights.analyze([make_round(i) for i in range(count)])
    assert result.comparison_status == "insufficient_data"
    assert not result.comparisons and not result.recommendations and result.message
    assert all(row.status == "insufficient_data" and row.observations == count
               and row.coefficient is None for row in result.correlations)


def test_endpoint_order_weighting_and_pairs(tmp_path, monkeypatch):
    monkeypatch.setattr(database, "DATABASE_PATH", tmp_path / "insights.db")
    with TestClient(main.app) as client:
        for i in reversed(range(11)):
            r = make_round(i)
            if i == 6:
                r = make_round(i, fairways_possible=0, fairway_hit=0)
            if i == 10:
                r = make_round(i, fairways_possible=7, fairway_hit=1)
            payload = r.model_dump(mode="json", exclude={"id"})
            assert client.post("/api/v1/rounds", json=payload).status_code == 201
        response = client.get("/api/v1/analytics/insights")
    assert response.status_code == 200
    body = response.json()
    assert body["comparison_status"] == "available"
    rows = {row["metric"]: row for row in body["comparisons"]}
    assert rows["score_to_par"] == dict(metric="score_to_par", previous=3, latest=8, difference=5)
    assert rows["gir_percentage"]["difference"] == -27.78
    assert rows["putts"]["latest"] == 33
    assert rows["penalty_strokes"]["previous"] == 3
    assert rows["fairway_percentage"]["latest"] == round(100 * 19 / 49, 2)
    correlations = {row["metric"]: row for row in body["correlations"]}
    assert correlations["fairway_percentage"]["observations"] == 10
    assert correlations["gir_percentage"]["observations"] == 11
    assert correlations["gir_percentage"]["coefficient"] == -1
    assert correlations["putts"]["coefficient"] == 1
    assert correlations["penalty_strokes"]["coefficient"] == 1


def test_constant_and_missing():
    rounds = [make_round(i, putts=30, fairway_hit=0, fairways_possible=0 if i >= 5 else 14)
              for i in range(10)]
    result = insights.analyze(rounds)
    rows = {row.metric: row for row in result.correlations}
    assert rows["putts"].status == "constant"
    assert rows["fairway_percentage"].status == "insufficient_data"
    assert rows["fairway_percentage"].observations == 5
    fairways = next(row for row in result.comparisons if row.metric == "fairway_percentage")
    assert fairways.previous == 0 and fairways.latest is None and fairways.difference is None
    constant = insights.analyze([make_round(i, score=72-i) for i in range(10)])
    assert all(row.status == "constant" and row.coefficient is None for row in constant.correlations)


@pytest.mark.parametrize("value,expected", [(0.499, 0), (0.5, 2), (-0.9, 2), (float("nan"), 0)])
def test_recommendation_direction_and_raw_threshold(monkeypatch, value, expected):
    monkeypatch.setattr(insights.statistics, "correlation", lambda x, y: value)
    result = insights.analyze([make_round(i % 5) for i in range(10)])
    assert len(result.recommendations) == expected
    if value == 0.499:
        assert all(row.coefficient == 0.5 for row in result.correlations)
    if value != value:
        assert all(row.status == "undefined" for row in result.correlations)
    if not expected:
        assert result.message
