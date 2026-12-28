import math
import statistics

from schemas import CorrelationResult, InsightsResponse, MetricComparison, PracticeMetric, RoundResponse

# Expected sign of correlation with strokes over par, label and practice suggestion.
PRACTICE = {
    "gir_percentage": (-1, "GIR", "Practice approach shots to the center of the green."),
    "fairway_percentage": (-1, "Fairway accuracy", "Try a narrower target corridor during tee-shot practice."),
    "putts": (1, "Putts", "Practice lag putts from three different distances."),
    "penalty_strokes": (1, "Penalty strokes", "Review penalty holes and identify safer targets."),
}

METHODOLOGY = (
    "Pearson r compares each metric with score relative to par across all rounds. "
    "Each metric needs 10 valid pairs and variation in both values. Rounds without "
    "fairway opportunities are excluded only from fairway analysis. Small samples are "
    "exploratory. Correlations show association, cannot establish causation and are "
    "not model predictions. Practice tips use recent declines or an expected-direction "
    "correlation with |r| ≥ 0.50 before rounding. This heuristic does not test statistical significance."
)


def period(rounds: list[RoundResponse]) -> dict[str, float | None]:
    possible = sum(r.fairways_possible for r in rounds)
    return {
        "score_to_par": statistics.mean(r.score - r.par for r in rounds),
        "putts": statistics.mean(r.putts for r in rounds),
        "gir_percentage": 100 * sum(r.gir for r in rounds) / (18 * len(rounds)),
        "fairway_percentage": 100 * sum(r.fairway_hit for r in rounds) / possible if possible else None,
        "penalty_strokes": statistics.mean(r.penalty_strokes for r in rounds),
    }


def compare(rounds: list[RoundResponse]) -> list[MetricComparison]:
    if len(rounds) < 10:
        return []
    previous = period(rounds[-10:-5])
    latest = period(rounds[-5:])
    rows = []
    for metric, old in previous.items():
        new = latest[metric]
        rows.append(MetricComparison(
            metric=metric,
            previous=round(old, 2) if old is not None else None,
            latest=round(new, 2) if new is not None else None,
            difference=round(new - old, 2) if new is not None and old is not None else None,
        ))
    return rows


def pearson(metric: PracticeMetric, pairs: list[tuple[int, float]]) -> CorrelationResult:
    result = CorrelationResult(metric=metric, observations=len(pairs),
                               coefficient=None, status="insufficient_data")
    if len(pairs) < 10:
        return result
    scores, values = zip(*pairs)
    if len(set(scores)) == 1 or len(set(values)) == 1:
        return result.model_copy(update={"status": "constant"})
    try:
        coefficient = statistics.correlation(scores, values)
    except (statistics.StatisticsError, ArithmeticError):
        return result.model_copy(update={"status": "undefined"})
    if not math.isfinite(coefficient):
        return result.model_copy(update={"status": "undefined"})
    return CorrelationResult(metric=metric, observations=len(pairs), status="available",
                             coefficient=max(-1.0, min(1.0, coefficient)))


def analyze(rounds: list[RoundResponse]) -> InsightsResponse:
    comparisons = compare(rounds)
    changes = {row.metric: row.difference for row in comparisons}
    pairs = {metric: [] for metric in PRACTICE}
    for r in rounds:
        score = r.score - r.par
        pairs["gir_percentage"].append((score, 100 * r.gir / 18))
        if r.fairways_possible:
            pairs["fairway_percentage"].append((score, 100 * r.fairway_hit / r.fairways_possible))
        pairs["putts"].append((score, r.putts))
        pairs["penalty_strokes"].append((score, r.penalty_strokes))

    recommendations = []
    correlations = []
    for metric, (direction, label, tip) in PRACTICE.items():
        result = pearson(metric, pairs[metric])
        coefficient = result.coefficient
        change = changes.get(metric)
        if change is not None and change * direction > 0:
            unit = " percentage points" if direction < 0 else " per round"
            verb = "fell" if direction < 0 else "rose"
            recommendations.append(f"{label} {verb} by {abs(change):g}{unit} in your latest five. {tip}")
        elif coefficient is not None and coefficient * direction >= 0.5:
            trend = "lower" if direction < 0 else "higher"
            recommendations.append(f"{label} tended to be {trend} in higher-scoring rounds relative to par. {tip}")
        if coefficient is not None:
            result.coefficient = round(coefficient, 2)
        correlations.append(result)

    message = None
    if len(rounds) < 10:
        message = f"Log {10 - len(rounds)} more to reach 10 rounds for comparisons and practice tips."
    elif not recommendations:
        message = "No clear practice priority yet. Keep logging rounds to check for emerging patterns."

    return InsightsResponse(
        round_count=len(rounds),
        comparison_status="available" if comparisons else "insufficient_data",
        comparisons=comparisons,
        correlations=correlations,
        recommendations=recommendations,
        message=message,
        methodology=METHODOLOGY,
    )
