from typing import Annotated, Literal, Self
from datetime import date
from pydantic import BaseModel, Field, model_validator

Holes = Annotated[int, Field(strict=True, ge=0, le=18)]
PositiveInt = Annotated[int, Field(strict=True, gt=0)]
UnsignedInt = Annotated[int, Field(strict=True, ge=0)]
Name = Annotated[str, Field(min_length=1)]
UnsignedFloat = Annotated[float, Field(strict=True, ge=0)]
Percentage = Annotated[float, Field(strict=True, ge=0, le=100)]

class HealthResponse(BaseModel):
    status: Literal["healthy"]
    service: Literal["golf-performance-api"]

class RoundCreate(BaseModel):
    date: date
    course_name: Name
    par: PositiveInt
    score: PositiveInt
    putts: UnsignedInt
    fairway_hit: Holes
    fairways_possible: Holes
    gir: Holes
    penalty_strokes: UnsignedInt

    @model_validator(mode="after")
    def validate_fairway_hits(self) -> Self:
        if self.fairway_hit > self.fairways_possible:
            raise ValueError("fairway_hit cannot be more than fairways_possible")
        return self

class RoundResponse(RoundCreate):
    id: int

class PerformanceSummaryResponse(BaseModel):
    round_count: UnsignedInt
    scoring_average: UnsignedFloat | None
    best_score: PositiveInt | None
    worst_score: PositiveInt | None
    score_range: UnsignedInt | None
    average_score_to_par: float | None
    average_putts: UnsignedFloat | None
    average_penalties: UnsignedFloat | None
    total_gir: UnsignedInt | None
    total_fairway_hit: UnsignedInt | None
    total_fairways_possible: UnsignedInt | None
    gir_percentage: Percentage | None
    fairway_percentage: Percentage | None

class PerformanceTrendPoint(BaseModel):
    round_id : PositiveInt
    date: date
    course_name: Name
    score: PositiveInt
    score_to_par: int
    putts: UnsignedInt
    gir_percentage: Percentage
    fairway_percentage: Percentage | None
    penalty_strokes: UnsignedInt
    rolling_scoring_average: UnsignedFloat
    cumulative_scoring_average: UnsignedFloat


PracticeMetric = Literal["gir_percentage", "fairway_percentage", "putts", "penalty_strokes"]


class MetricComparison(BaseModel):
    metric: PracticeMetric | Literal["score_to_par"]
    previous: float | None
    latest: float | None
    difference: float | None


class CorrelationResult(BaseModel):
    metric: PracticeMetric
    observations: UnsignedInt
    coefficient: Annotated[float, Field(ge=-1, le=1)] | None
    status: Literal["available", "insufficient_data", "constant", "undefined"]


class InsightsResponse(BaseModel):
    round_count: UnsignedInt
    comparison_status: Literal["available", "insufficient_data"]
    comparisons: list[MetricComparison]
    correlations: list[CorrelationResult]
    recommendations: list[str]
    message: str | None
    methodology: str
