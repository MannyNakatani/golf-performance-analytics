# Golf Performance Analytics

A full-stack golf performance analytics application designed to help competitive golfers track historical performance, identify statistical trends, and make data-informed practice decisions.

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

- Round Management: Create, view, edit, and delete golf rounds with validated inputs and persistent SQLite storage.  
- Performance Dashboard: Track nine key performance metrics, including scoring average, GIR, fairway accuracy, and putting statistics.  
- Interactive Visualizations: Explore historical scoring trends, five-round rolling averages, and cumulative averages.  
- Dynamic Filtering: Analyze performance by course, date range, and number of recent rounds.  
- Statistical Insights: Evaluate recent performance changes and relationships between golf statistics and scoring using Pearson correlation.  
- Personalized Recommendations: Generate data-informed practice suggestions using statistical analysis and rule-based algorithms.  
- Responsive Interface: Access a responsive dashboard with automatic data synchronization and error handling.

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

## Analytical Methodology

| Method | Description |
|---|---|
| Score Relative to Par | Calculates the difference between total strokes and course par. |
| Weighted Fairway Accuracy | Divides total fairways hit by total available fairways across selected rounds. |
| Rolling Average | Calculates scoring averages over the latest five available rounds at each observation. |
| Cumulative Average | Tracks the average score across all rounds up to each chronological observation. |
| Performance Comparison | Compares the latest five rounds against the preceding five rounds. |
| Pearson Correlation | Measures linear relationships between performance metrics and score relative to par. |
| Rule-Based Recommendations | Generates practice suggestions based on recent performance changes and directionally appropriate correlations. |

Correlation analysis requires at least ten valid paired observations per metric. Correlation-based recommendations use an absolute coefficient threshold of 0.5 as an exploratory heuristic.

### Analytics Query Parameters

The summary and trends endpoints support:

| Parameter | Description |
|---|---|
| course_name | Filter by golf course |
| start_date | Inclusive starting date |
| end_date | Inclusive ending date |
| last_n | Limit analysis to the most recent rounds |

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

From the frontend directory:

```bash
npm run build
```

Navigate to the backend directory with the Python virtual environment activated:

```bash
cd ../backend
python -m uvicorn main:app
```

Open **http://localhost:8000** in your browser.

## Environment Configuration

Optional development configuration:

`backend/.env`:

```env
CORS_ORIGINS=["http://localhost:5173","http://127.0.0.1:5173"]
```

`frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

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

Tests use isolated temporary databases to protect actual golf records.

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
