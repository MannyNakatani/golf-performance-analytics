from schemas import PerformanceSummaryResponse, PerformanceTrendPoint
import database
from datetime import date 

def get_performance_summary(course_name: str | None = None, start_date: date | None = None,
                            end_date: date | None = None, last_n: int | None = None) -> PerformanceSummaryResponse:
    summary = database.get_performance_statistics(course_name, start_date, end_date, last_n)
    for key in summary:
        if isinstance(summary[key], float):
            summary[key] = round(summary[key], 2) 

    return PerformanceSummaryResponse(**summary)

def calculate_rolling_average(score: list[int], current_index: int, 
                               window_size: int) -> float:
    start = max(0, current_index - window_size + 1)
    rounds = score[start:current_index + 1]
    return round(sum(rounds)/len(rounds), 2)

def get_performance_trends(course_name: str | None = None, start_date: date | None = None,
                            end_date: date | None = None, last_n: int | None = None) -> list[PerformanceTrendPoint]:
    all_rounds = database.get_historical_rounds(course_name, start_date, end_date, last_n)
    scores = [round_data.score for round_data in all_rounds]
    trends = []
    for i, r in enumerate(all_rounds):
        rolling_average = calculate_rolling_average(scores, i, 5)
        cumulative_scoring_average = calculate_rolling_average(scores, i, i + 1)
        score_to_par = r.score - r.par
        gir_percentage = round(100.0 * r.gir / 18, 2)
        fairway_percentage = None if r.fairways_possible == 0 else round(100.0 * r.fairway_hit / r.fairways_possible, 2)
        trends.append(PerformanceTrendPoint(rolling_scoring_average=rolling_average, cumulative_scoring_average=cumulative_scoring_average,
                                            score_to_par=score_to_par, gir_percentage=gir_percentage, fairway_percentage=fairway_percentage, 
                                            round_id = r.id, **r.model_dump()))

    return trends