# HomesteadManager

A local-first nursery and harvest dashboard that tracks tree inventory, graft outcomes, and seasonal yields. Built for small-scale growers who want professional-grade insight without cloud overhead.

## Highlights
- **React + TypeScript UI** with a bold, editorial layout and responsive analytics
- **ASP.NET Core Minimal API** with EF Core + SQLite (zero-cost local storage)
- **Analytics-ready data model** for graft success, inventory status, and harvest trends
- **Seed data** to make the dashboard impressive on first run

## Tech Stack
- Frontend: React (Vite) + TypeScript + Tailwind CSS + D3
- Backend: ASP.NET Core 8 Minimal API
- Database: SQLite (EF Core Code-First migrations)

## Getting Started (Local)

### Prerequisites
- .NET 8 SDK
- Node.js 18+ (or 20+)

### 1) Start the API
```bash
cd HomesteadManager.Api
# first run will create App_Data/homestead.db and seed sample data

dotnet restore
dotnet run
```
The API runs on `https://localhost:7264` by default (see `HomesteadManager.Api/Properties/launchSettings.json`).

If you see HTTPS trust warnings, run:
```bash
dotnet dev-certs https --trust
```

### 2) Start the React app
```bash
cd HomesteadManager.Web
npm install
npm run dev
```
Open the app at `http://localhost:5173`.

### 3) Adjust API base URL (if needed)
The React app uses `HomesteadManager.Web/.env`:
```
VITE_API_BASE_URL=https://localhost:7264
```
Change it if you run the API on a different port.

## Project Structure
```
HomesteadManager.Api/   # ASP.NET Core API + EF Core SQLite
HomesteadManager.Web/   # React + Vite frontend
REQUIREMENTS.md         # Product requirements document
```

## API Overview
- `GET /api/trees` - list trees
- `GET /api/trees/summary` - dashboard counts + graft success
- `POST /api/trees` - create tree
- `GET /api/harvests` - list harvest logs
- `GET /api/harvests/series` - monthly totals for charts
- `POST /api/harvests` - create harvest log

Swagger is enabled at `https://localhost:7264/swagger`.

## Why This Looks Good to a Hiring Manager
- Demonstrates **full-stack fluency** in modern React and ASP.NET Core
- Uses a **clean, local-first architecture** with EF Core migrations
- Models **real-world data relationships** (grafting, inventory, yield tracking)
- Includes **analytics visuals** instead of just CRUD tables

## Next Ideas
- QR code generation for tree tags
- Photo uploads for disease and growth tracking
- Export to CSV or connect to Azure SQL for scale

---
Built to show practical, production-style engineering in a weekend-sized scope.
