# Golf Performance Analytics

A local web app for golfers who track 18-hole rounds. Log a scorecard, explore scoring trends by course and date, and use recent changes in your game to plan practice.

## Why track more than the score?

Two rounds of 85 can tell different stories. One might include several penalties, while another might involve more putts. Recording those counts alongside fairways and greens gives recreational golfers a way to compare rounds and decide what to investigate next.

The app uses descriptive statistics and rule-based practice suggestions. It has no trained machine learning model and makes no score predictions.

## Features and screenshots

| Page | What you can do | Screenshot |
| --- | --- | --- |
| Dashboard | Filter by course, date range and recent round count. Compare summary statistics with scoring trends. | _Dashboard screenshot pending_ |
| Round History | Review saved rounds, correct entries or delete a round. | _Round History screenshot pending_ |
| Log Round | Enter the course, date, score and supporting statistics. | _Log Round screenshot pending_ |
| Performance Insights (Insights tab) | Compare two five-round periods, review correlations and read practice suggestions. | _Performance Insights screenshot pending_ |

## Run locally

Start in the repository root. Use Python 3.14.x (required by the backend), Node.js 22.12 or newer with npm, and a modern browser. Python's SQLite library must support STRICT tables (SQLite 3.37 or newer).

### Development mode (two servers)

Run FastAPI on port 8000 and Vite on port 5173 for live updates. For single-server mode, follow the installation steps below through the pip install and npm ci commands, skip both server commands, then follow [Single-server production mode](#single-server-production-mode).

#### Windows (PowerShell)

Start the API in the first terminal. Calling the virtual environment's Python directly avoids needing to activate it.

```powershell
cd backend
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -c requirements.lock -e ".[dev]"
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

In a second terminal at the repository root, start the frontend.

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

#### macOS (Terminal)

Start the API in the first terminal.

```bash
cd backend
python3.14 -m venv .venv
.venv/bin/python -m pip install -e ".[dev]"
.venv/bin/python -m uvicorn main:app --reload
```

The backend lock file was generated on Windows. The macOS command resolves the project and development dependencies from `pyproject.toml`.

In a second terminal at the repository root, start the frontend.

```bash
cd frontend
npm ci
npm run dev
```

Open [the dashboard](http://localhost:5173). Check [API health](http://127.0.0.1:8000/api/v1/health) or explore [interactive API documentation](http://127.0.0.1:8000/docs). The API initializes the table on startup. A fresh installation starts empty.

For subsequent runs, repeat the directory changes and the Uvicorn and Vite startup commands. Use Ctrl+C in each terminal to stop the servers.

### Single-server production mode

After installing dependencies, stop any running development servers. From the repository root, build the frontend and start FastAPI in one terminal.

**Windows (PowerShell)**

```powershell
cd frontend
npm.cmd run build
cd ../backend
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

**macOS**

```bash
cd frontend
npm run build
cd ../backend
.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Open [http://localhost:8000](http://localhost:8000). FastAPI serves the compiled HTML at `/` and static files under `/assets/`. The production client calls `/api/v1/` on the same origin and ignores `VITE_API_BASE_URL`. [Swagger UI](http://localhost:8000/docs), [ReDoc](http://localhost:8000/redoc), [OpenAPI JSON](http://localhost:8000/openapi.json) and [health](http://localhost:8000/api/v1/health) remain available.

For later starts, run only the Uvicorn command from `backend/`. Rebuild after frontend changes. Git ignores `frontend/dist/`, so build it on each fresh checkout. If the build is missing, `/` returns HTTP 503 with instructions while the API remains usable. Build the frontend and restart Uvicorn to register the assets directory.

### Optional environment settings

Defaults work without any environment files. For overrides, copy the corresponding `.env.example` to `.env` in the same directory and restart the affected server.

| File | Variable | Default |
| --- | --- | --- |
| `backend/.env` | `CORS_ORIGINS` | `["http://localhost:5173","http://127.0.0.1:5173"]` |
| `frontend/.env` | `VITE_API_BASE_URL` (development only) | `http://127.0.0.1:8000` |

Use a JSON array of browser origins for CORS. Vite requires port 5173 by default and stops if it is occupied. If you change the development API port, update the base URL and leave off `/api/v1`. Vite embeds client settings in the bundle, so keep secrets out of them.

### Tests and build

From `backend/`, run the pytest suite covering health, round operations, database constraints, analytics and insights. Database tests use temporary SQLite files.

```powershell
# Windows
.\.venv\Scripts\python.exe -m pytest -q
```

```bash
# macOS
.venv/bin/python -m pytest -q
```

From `frontend/`, run the following checks (use `npm.cmd` in PowerShell). There is no frontend test script.

```sh
npm run lint
npm run build
```

The build runs TypeScript checks and writes the Vite production bundle to `frontend/dist/`.

## Technology and architecture

React 19 and TypeScript render the interface. Tailwind CSS handles styling, Lucide supplies icons and Recharts draws the scoring chart. Vite serves and builds the client. Uvicorn runs FastAPI, Pydantic validates payloads, and Python's sqlite3 module executes parameterized queries.

```mermaid
flowchart LR
    UI[React pages] --> Client[api.ts]
    Client -->|HTTP / JSON| API[FastAPI routes]
    API -->|Round operations| DB[database.py]
    API --> Stats[analytics.py]
    Stats -->|Summary and history queries| DB
    API -->|Full round history| Rules[insights.py]
    DB --> SQLite[(SQLite rounds)]
```

### Repository structure

```text
backend/
  main.py                 Routes, settings, CORS and startup
  schemas.py              Request and response models
  database.py             SQLite schema, persistence and queries
  analytics.py            Summaries and scoring trends
  insights.py             Comparisons, correlations and practice rules
  tests/                  pytest suite
  pyproject.toml          Python dependencies and test configuration
  requirements.lock       Windows dependency versions
frontend/
  src/
    App.tsx               Navigation and application state
    Dashboard.tsx         Filters and summary statistics
    TrendChart.tsx        Scoring chart
    RoundForm.tsx         Create and edit form
    RoundHistory.tsx      Saved rounds
    Insights.tsx          Comparisons and recommendations
    api.ts, types.ts      HTTP requests and shared types
  package.json            Dependencies and npm scripts
  package-lock.json       Resolved npm dependencies
  vite.config.ts          Build plugins and development server
```

## Database design

Each row in the single STRICT `rounds` table in `backend/golf.db` represents one round. All input columns are required. The database generates the ID. Courses are stored as entered, so consistent spelling matters for filtering.

| Column | SQLite type | Constraint or meaning |
| --- | --- | --- |
| `id` | INTEGER | Autoincrementing primary key |
| `date` | TEXT | ISO calendar date, YYYY-MM-DD |
| `course_name` | TEXT | Nonempty name |
| `par`, `score` | INTEGER | Positive stroke counts |
| `putts`, `penalty_strokes` | INTEGER | Nonnegative counts |
| `fairway_hit`, `fairways_possible` | INTEGER | 0–18 each, hits cannot exceed opportunities |
| `gir` | INTEGER | Greens in regulation, 0–18 |

## REST API

All paths below are relative to `/api/v1`. Successful requests return HTTP 200 unless indicated. Missing round IDs return 404. Invalid payloads and invalid filter values return 422.

| Method | Path | Result |
| --- | --- | --- |
| GET | `/health` | Service name and health status |
| POST | `/rounds` | 201, saved round with generated ID |
| GET | `/rounds` | All rounds in ascending ID order |
| GET | `/rounds/{round_id}` | One round |
| PUT | `/rounds/{round_id}` | Replace all input fields and return the updated round |
| DELETE | `/rounds/{round_id}` | 204, empty body |
| GET | `/analytics/summary` | Round count, scoring statistics, averages, totals and percentages |
| GET | `/analytics/trends` | Chronological round metrics with rolling and cumulative scores |
| GET | `/analytics/insights` | Full-history correlations, recent comparisons, practice tips and methodology |

Example JSON body for POST or PUT

```json
{
  "date": "2026-05-12",
  "course_name": "Example Course",
  "par": 72,
  "score": 85,
  "putts": 33,
  "fairway_hit": 8,
  "fairways_possible": 14,
  "gir": 7,
  "penalty_strokes": 2
}
```

Summary and trends accept optional `course_name` (exact match), `start_date` and `end_date` (inclusive ISO dates), and `last_n` (positive integer). The end date cannot precede the start date. The API applies course and date filters first, then takes the newest N matches by date and ID. Trends display those matches oldest first. Dashboard filters do not affect Insights.

## How the statistics work

- **Scoring.** Score to par is score minus par. The example above is +13. The summary reports mean score, best (lowest), worst (highest), range, mean score to par, putts and penalties. An empty selection returns zero rounds and null aggregates.
- **Five-round rolling average.** Each point averages the current gross score and up to four preceding scores in the selected history. The first four points use only available scores. The cumulative average includes every selected score through that point.
- **Greens in regulation (GIR).** Divide total greens reached in regulation by 18 times the number of rounds and multiply by 100.
- **Weighted fairway accuracy.** Divide total hits by total opportunities and multiply by 100. For 7 of 14 and 4 of 4, the combined result is 11 of 18 (61.11%). Each opportunity carries equal weight. A period with no opportunities has no defined percentage.

### Pearson correlation

Insights pairs each round's score to par with each of four metrics separately. Pearson's *r* measures linear association. For each pair, subtract each variable's mean from its value. Call these deviations dx and dy. The coefficient is `sum(dx × dy) / sqrt(sum(dx²) × sum(dy²))`.

Values range from −1 to +1. A negative value for GIR means higher GIR tends to accompany lower scores relative to par. A positive value for putts means more putts tend to accompany higher scores relative to par. Values near zero indicate little linear association.

Each valid round contributes one pair per metric. Fairway correlation uses per-round percentages and skips rounds with zero opportunities only for that metric. The API requires at least 10 valid pairs and variation in both series. It returns a null coefficient with a status for insufficient, constant or undefined data.

### How practice suggestions are selected

After 10 rounds, Insights compares the latest five with the preceding five. It subtracts the previous period from the latest using unrounded period values, then rounds the difference to two decimals. Score to par provides context. Each practice metric can generate one tip.

| Metric | Recent decline | Correlation fallback | Practice focus |
| --- | --- | --- | --- |
| GIR | Lower percentage | r ≤ −0.50 | Aim approaches at the center of the green |
| Fairway accuracy | Lower percentage | r ≤ −0.50 | Narrow the tee-shot target corridor |
| Putts | Higher average | r ≥ 0.50 | Lag putting from three distances |
| Penalty strokes | Higher average | r ≥ 0.50 | Review penalty holes for safer targets |

A decline in the rounded difference takes priority. Percentage changes use percentage points. If a metric has no decline or its comparison is unavailable, the rule checks its full-history correlation **before rounding**. A displayed 0.50 can therefore fall short of the threshold. If neither rule fires for any metric, the app reports no clear priority.

## Known limitations

- One local database holds all rounds. There are no user accounts or access controls. Keep the API on a trusted local machine.
- The calculations assume 18 holes. Score to par does not adjust for course difficulty, tees or playing conditions.
- Small samples and outliers can distort correlations. The rules do not test statistical significance, establish causation or estimate the strokes a practice change would save.

## Potential improvements

- Add automated frontend tests for filters and round editing.
- Support nine-hole rounds with appropriate denominators.
- Add data export for backups and independent analysis.
