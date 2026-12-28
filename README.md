# Golf Performance Analytics

A full-stack golf performance analytics application designed to help competitive golfers track historical performance, identify statistical trends, and make data-informed practice decisions.

Built with React, TypeScript, Python, FastAPI, and SQLite.

## Overview

Competitive golfers collect performance statistics but often lack the tools to translate those numbers into actionable insights.

Golf Performance Analytics addresses this problem by combining round management, interactive data visualization, statistical analysis, and personalized practice recommendations in a centralized application.

The project combines my background in competitive golf with my interest in software engineering, data analytics, and sports technology.

## Application Preview

### Performance Dashboard

Track key performance indicators, visualize scoring trends, and filter historical performance.

<img width="947" height="497" alt="dashboard" src="https://github.com/user-attachments/assets/46c4b98d-1277-4d41-9d51-a317e210ed5c" />

### Round History

View, edit, and delete previously recorded golf rounds.

<img width="944" height="497" alt="round_history" src="https://github.com/user-attachments/assets/0caa8bfd-cba0-4811-847b-51093691343f" />

### Log Round

Record golf performance statistics through a validated submission form.

<img width="944" height="496" alt="log_round" src="https://github.com/user-attachments/assets/f23cd2fc-2f0e-47fb-a15c-55fcc6307c5f" />

### Performance Insights

Explore statistical relationships, recent performance changes, and personalized practice recommendations.

<img width="947" height="498" alt="insights" src="https://github.com/user-attachments/assets/a2141d38-ae94-4382-89cf-02c31c9045c4" />

## Core Features

### Round Management

- Create, retrieve, update, and delete golf rounds.
- Record scores, course information, putts, greens in regulation, fairways hit, and penalty strokes.
- Validate user input through frontend and backend validation.
- Persist historical records using SQLite.

### Performance Analytics

- Scoring average, best score, and worst score.
- Average score relative to par.
- Greens in regulation percentage.
- Weighted fairway accuracy.
- Average putts and penalty strokes.
- Total rounds played.
- Five-round rolling scoring averages.
- Cumulative scoring averages.
- Course, date range, and recent-round filtering.

### Intelligent Performance Insights

- Comparison of the latest five rounds against the previous five.
- Pearson correlation analysis between performance statistics and scoring.
- Personalized, rule-based practice recommendations.
- Explicit handling of insufficient data and undefined correlations.
- Transparent statistical methodology and limitations.

### User Experience

- Responsive dashboard.
- Interactive data visualizations.
- Automatic data synchronization after round modifications.
- Loading, error, and empty states.
- API connection monitoring.
- Single-server application mode.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Data Validation | Pydantic |
| Database | SQLite, SQL |
| Statistical Analysis | Python statistics module |
| Testing | Pytest, FastAPI TestClient |
| Version Control | Git, GitHub |

## System Architecture

The application separates presentation, API communication, business logic, and database operations.

In single-server mode, FastAPI serves both the compiled React frontend and the REST API.

```mermaid
flowchart TD
    A[User Browser] --> B[FastAPI Server]
    B --> C[Compiled React Frontend]
    C --> D[REST API]
    D --> E[Round Management]
    D --> F[Performance Analytics]
    D --> G[Performance Insights]
    E --> H[Database Layer]
    F --> H
    G --> H
    H --> I[(SQLite Database)]
```

### Architecture Principles

- Separation of concerns between frontend and backend.
- Centralized business logic and data validation.
- Parameterized SQL queries.
- Persistent relational data storage.
- Typed API contracts.
- Modular and maintainable source code.
- Minimal external dependencies.

## Repository Structure

```text
golf-performance-analytics/
├── backend/
│   ├── main.py
│   ├── analytics.py
│   ├── insights.py
│   ├── database.py
│   ├── schemas.py
│   ├── pyproject.toml
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Insights.tsx
│   │   ├── TrendChart.tsx
│   │   ├── RoundForm.tsx
│   │   ├── RoundHistory.tsx
│   │   ├── api.ts
│   │   ├── types.ts
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   └── index.html
├── .gitignore
└── README.md
```

## Database Design

The application uses SQLite to persist historical 18-hole golf rounds.

### Rounds Table

| Field | Type | Description |
|---|---|---|
| id | INTEGER | Unique round identifier |
| date | TEXT | Date played |
| course_name | TEXT | Golf course name |
| par | INTEGER | Course par |
| score | INTEGER | Total strokes |
| putts | INTEGER | Total putts |
| fairway_hit | INTEGER | Fairways hit |
| fairways_possible | INTEGER | Available fairways |
| gir | INTEGER | Greens in regulation |
| penalty_strokes | INTEGER | Total penalty strokes |

Database constraints and Pydantic validation protect data integrity. Parameterized SQL queries are used to safely interact with the database.

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Application health check |
| GET | `/api/v1/rounds` | Retrieve all rounds |
| GET | `/api/v1/rounds/{id}` | Retrieve a specific round |
| POST | `/api/v1/rounds` | Create a round |
| PUT | `/api/v1/rounds/{id}` | Update a round |
| DELETE | `/api/v1/rounds/{id}` | Delete a round |
| GET | `/api/v1/analytics/summary` | Performance summary |
| GET | `/api/v1/analytics/trends` | Historical performance trends |
| GET | `/api/v1/analytics/insights` | Statistical insights and recommendations |

Interactive API documentation is available through Swagger UI at:

http://localhost:8000/docs

### Analytics Query Parameters

The summary and trends endpoints support:

| Parameter | Description |
|---|---|
| course_name | Filter by golf course |
| start_date | Inclusive starting date |
| end_date | Inclusive ending date |
| last_n | Limit analysis to the most recent rounds |

## Analytical Methodology

### Score Relative to Par

Normalizes scoring performance relative to the par of each golf course.

```text
Score to Par = Score - Course Par
```

### Greens in Regulation

Measures the percentage of greens reached in regulation across recorded rounds.

```text
GIR (%) = Total GIR / Total Holes Played × 100
```

### Weighted Fairway Accuracy

Calculates fairway accuracy using total fairways hit and total available fairways, accounting for differences in the number of available fairways across courses.

```text
Fairway Accuracy (%) =
    Total Fairways Hit / Total Available Fairways × 100
```

### Five-Round Rolling Average

Calculates the average score across the current round and up to four preceding rounds to reduce short-term fluctuations and highlight scoring trends.

When fewer than five rounds are available, the calculation uses the available rounds.

### Cumulative Scoring Average

Calculates the average score across all rounds up to each chronological observation.

### Recent Performance Comparison

Compares the latest five rounds against the preceding five rounds across five performance metrics.

At least ten recorded rounds are required.

### Pearson Correlation

Measures the strength and direction of linear relationships between score relative to par and:

- Greens in regulation.
- Fairway accuracy.
- Putts.
- Penalty strokes.

Correlation coefficients range from -1 to +1.

At least ten valid paired observations are required per metric. Undefined correlations and constant-valued variables are handled explicitly.

### Practice Recommendations

Recommendations are generated using recent performance changes and directionally appropriate correlations.

Correlation-based recommendations require an absolute correlation coefficient of at least 0.5.

This threshold is a heuristic rather than a test of statistical significance. Correlations are exploratory, do not establish causation, and should not be interpreted as predictions of future performance.

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/MannyNakatani/golf-performance-analytics.git
cd golf-performance-analytics
```

### 2. Backend Setup

Navigate to the backend directory.

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows (PowerShell)**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
source .venv/bin/activate
```

Install the backend dependencies.

```bash
python -m pip install -e .
```

### 3. Frontend Setup

From the project root:

```bash
cd frontend
npm ci
```

## Running the Application

### Single-Server Mode (Recommended)

This mode serves the complete application through one FastAPI server.

Build the frontend:

```bash
cd frontend
npm run build
```

Return to the project root, navigate to the backend directory, and activate the Python virtual environment.

```bash
cd ../backend
python -m uvicorn main:app
```

Open the application:

**http://localhost:8000**

No separate frontend development server is required.

The SQLite database is initialized automatically when the backend starts.

Frontend source code changes require a new production build.

### Development Mode

For active development, run the backend and frontend in separate terminals.

**Terminal 1 — Backend**

From the backend directory, with the virtual environment activated:

```bash
python -m uvicorn main:app --reload
```

**Terminal 2 — Frontend**

From the frontend directory:

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |

Development mode supports frontend hot reload and automatic backend reloading.

## Environment Configuration

The backend supports configurable CORS origins for local development.

Example `backend/.env`:

```env
CORS_ORIGINS=["http://localhost:5173","http://127.0.0.1:5173"]
```

Example `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Single-server mode uses same-origin API requests.

Local environment files, databases, virtual environments, dependencies, and compiled frontend assets are excluded from version control.

## Testing

The backend includes 66 automated tests covering:

- API health checks.
- Round CRUD operations.
- Request validation.
- Database persistence.
- Database constraints.
- Performance summary calculations.
- Historical scoring trends.
- Statistical correlations.
- Performance insights.
- Insufficient-data handling.

Run backend tests from the backend directory:

```bash
python -m pytest
```

Run frontend verification from the frontend directory:

```bash
npm run lint
npm run build
```

Automated backend tests use isolated temporary databases to avoid modifying actual golf records.

## Engineering Decisions

### SQLite Instead of PostgreSQL

SQLite provides persistent relational storage without requiring a separate database server, reducing setup complexity for a single-user application.

### Backend-Driven Analytics

Statistical calculations are performed in the backend rather than duplicated in the frontend. This centralizes analytical logic and maintains consistency across API responses.

### Statistical Analysis Instead of Machine Learning

A trained predictive model requires sufficient historical data for meaningful training and evaluation.

Given the limited initial dataset, this project deliberately uses transparent statistical methods and rule-based recommendations rather than introducing an unreliable machine learning model.

### Single-Server Distribution

Serving the compiled React frontend through FastAPI simplifies local application startup while preserving a separate development workflow.

## Known Limitations

- Designed for a single golfer.
- Only supports 18-hole rounds.
- No authentication or multi-user accounts.
- Insights analyze the complete round history independently of dashboard filters.
- Small datasets may produce unstable statistical correlations.
- Recommendations are exploratory and do not establish causation.
- No trained predictive machine learning model.
- Local deployment rather than a publicly hosted production service.

## Future Improvements

- Shot-level performance tracking.
- Strokes gained analysis.
- Tournament and practice-round comparisons.
- CSV import and export.
- Multi-user support and authentication.
- Predictive scoring models with sufficient training data.
- Cloud deployment and database migration.

## Author

**Manato Nakatani**

Developed as a software engineering portfolio project combining competitive golf experience, full-stack development, and statistical performance analysis.
