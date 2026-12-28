from pathlib import Path
from fastapi import FastAPI, Response, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic_settings import BaseSettings, SettingsConfigDict
from schemas import HealthResponse, RoundCreate, RoundResponse, PerformanceSummaryResponse, PerformanceTrendPoint
import database
from contextlib import asynccontextmanager
import analytics
import insights
from schemas import InsightsResponse
from datetime import date
from typing import Annotated

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).with_name(".env"),
        env_file_encoding="utf-8",
        validate_default=True,
    )

    # default CORS origins
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

settings = Settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    database.init_db()
    yield

app = FastAPI(title="Golf Performance API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
)

def validate_date_range(start_date: date | None, end_date: date | None) -> None:
    if start_date is not None and end_date is not None:
        if end_date < start_date:
            raise HTTPException(
                status_code = 422,
                detail = "End date cannot be before start date."
            )

@app.get("/api/v1/health", response_model=HealthResponse, tags=["system"])
def get_health() -> HealthResponse:
    return HealthResponse(status="healthy", service="golf-performance-api")

@app.post("/api/v1/rounds", response_model=RoundResponse,tags=["rounds"], status_code=201)
def create_round(new_round: RoundCreate) -> RoundResponse:
    return database.create_round(new_round)

@app.get("/api/v1/rounds", response_model=list[RoundResponse], tags=["rounds"])
def get_rounds() -> list[RoundResponse]:
    return database.get_rounds()

@app.get("/api/v1/rounds/{round_id}", response_model=RoundResponse,  tags=["rounds"])
def get_round(round_id: int) -> RoundResponse:
    retrieved_round = database.get_round(round_id)
    if retrieved_round is None:
        raise HTTPException(status_code=404, detail="Round not found")
    return retrieved_round

@app.put("/api/v1/rounds/{round_id}", response_model=RoundResponse, tags=["rounds"])
def update_round(round_id: int, updated_round: RoundCreate) -> RoundResponse:
    new_round = database.update_round(round_id, updated_round)
    if new_round is None:
        raise HTTPException(status_code=404, detail="Round not found")
    return new_round

@app.delete("/api/v1/rounds/{round_id}", tags=["rounds"], status_code=204)
def delete_round(round_id: int) -> Response:
    deleted = database.delete_round(round_id)
    if deleted is False:
        raise HTTPException(status_code=404, detail="Round not found")
    return Response(status_code=204)

@app.get("/api/v1/analytics/summary", response_model=PerformanceSummaryResponse, tags=["analytics"], status_code=200)
def get_filtered_summary(course_name: Annotated[str | None, Query(min_length=1)] = None, start_date: date | None = None,
                            end_date: date | None = None, last_n: Annotated[int | None, Query(gt=0)] = None) -> PerformanceSummaryResponse:
    validate_date_range(start_date, end_date)
    return analytics.get_performance_summary(course_name, start_date, end_date, last_n)

@app.get("/api/v1/analytics/trends", response_model=list[PerformanceTrendPoint], tags=["analytics"], status_code=200)
def get_trends(course_name: Annotated[str | None, Query(min_length=1)] = None, start_date: date | None = None,
                            end_date: date | None = None, last_n: Annotated[int | None, Query(gt=0)] = None) -> list[PerformanceTrendPoint]:
    validate_date_range(start_date, end_date)
    return analytics.get_performance_trends(course_name, start_date, end_date, last_n)


@app.get("/api/v1/analytics/insights", response_model=InsightsResponse, tags=["analytics"])
def get_insights() -> InsightsResponse:
    return insights.analyze(database.get_historical_rounds())


FRONTEND_DIST = Path(__file__).resolve().parents[1] / "frontend" / "dist"
ASSETS = FRONTEND_DIST / "assets"

ASSETS_AVAILABLE = ASSETS.is_dir()
if ASSETS_AVAILABLE:
    app.mount("/assets", StaticFiles(directory=ASSETS), name="assets")


@app.get("/", include_in_schema=False)
def frontend() -> FileResponse:
    index = FRONTEND_DIST / "index.html"
    if not ASSETS_AVAILABLE or not index.is_file() or not ASSETS.is_dir():
        raise HTTPException(
            status_code=503,
            detail="Frontend unavailable. Run npm run build in frontend/ and restart the server. API docs are at /docs.",
        )
    return FileResponse(index, headers={"Cache-Control": "no-cache"})
