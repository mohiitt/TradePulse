# TradePulse - Real-Time Market Dashboard

TradePulse is a full-stack app that streams real-time-ish stock market quotes using the free Alpha Vantage API. It features a React (TypeScript) frontend and a FastAPI backend with REST and WebSocket endpoints.

## Features
- Live updates via WebSocket (`/ws/stock/{symbol}`)
- REST endpoint for initial fetch (`/api/stock/{symbol}`)
- Historical data endpoint (`/api/history/{symbol}`) using Alpha Vantage TIME_SERIES_DAILY
- Clean UI with TailwindCSS
- Recharts line chart for live prices
- Caching to respect Alpha Vantage rate limits
- Unit tests: Jest (frontend) and pytest (backend)
- Docker support and docker-compose
- In production, FastAPI can serve the built React app
- JWT Authentication (register/login)
- User watchlists persisted in SQLite (default)

## Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Alpha Vantage API key (free): https://www.alphavantage.co/support/#api-key

## Setup
1. Clone the repo and create your env file
```
cp .env.example .env
# edit .env and set ALPHAVANTAGE_API_KEY and JWT_SECRET
```

2. Backend setup
```
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --app-dir backend
```

3. Frontend setup
```
cd frontend
npm install
npm run dev
```

The frontend will default to `VITE_BACKEND_URL=http://localhost:8000`.

## Docker
```
docker-compose up --build
```
- Backend: http://localhost:8000
- Frontend (dev): http://localhost:5173

## Production build
- Build frontend: `cd frontend && npm run build`
- The FastAPI app will serve `frontend/dist` automatically if present.

## Authentication
- Register: `POST /api/auth/register` with JSON `{ email, password }`
- Login: `POST /api/auth/login` with form `{ username, password }`
- Use the returned `access_token` as `Authorization: Bearer <token>`

## Watchlist API
- `GET /api/watchlist` (auth): list user's watchlist
- `POST /api/watchlist` (auth): `{ symbol }` add (idempotent)
- `DELETE /api/watchlist/{item_id}` (auth): remove item

## WebSocket streaming
- `ws://host/ws/stock/{symbol}` streams JSON `Quote`
- For tests/dev you can limit messages: `?max=2&interval=0`

## Testing
- Backend (pytest):
```
source .venv/bin/activate
PYTHONPATH=. pytest -v backend
```
- Frontend (Jest):
```
cd frontend
npm test
```

## Linting, formatting, and type checking
- Backend: Ruff + Black (CI runs `ruff check` and `black --check`)
- Frontend:
  - Lint: `npm run lint`
  - Format check: `npm run format`
  - Type check: `npm run typecheck`

## GitHub Actions CI
- Workflow: `.github/workflows/ci.yml`
- Runs backend lint + pytest, and frontend typecheck/lint/tests on PRs and main

## Project Structure
```
/backend
  app/
    alpha_vantage.py
    cache.py
    main.py
    schemas.py
    db.py
    models.py
    auth.py
  requirements.txt
/frontend
  src/
    api/
    components/
  package.json
  vite.config.ts
  tsconfig.json
  index.html

docker-compose.yml
```

## Notes
- Alpha Vantage free tier is limited (5 req/min, 500/day). The backend caches quotes and simulates small ticks between real fetches to provide a smooth stream without hammering the API.
