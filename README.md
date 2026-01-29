# HomesteadManager

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white&style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white&style=flat-square)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white&style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC?logo=tailwindcss&logoColor=white&style=flat-square)
![.NET](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet&logoColor=white&style=flat-square)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white&style=flat-square)

Local-first nursery and harvest intelligence built for small-scale growers who want clarity without cloud overhead.

**Quick hits**
- 🌿 Full-stack React UI + ASP.NET Core API
- 📊 Analytics-ready dashboard, trends, and KPIs
- 🧾 CSV exports for trees and harvest logs
- 🏷️ Printable QR tags for physical tracking
- 🧪 Seed data for a strong first impression

## 📸 Screenshots (placeholders)
![Dashboard](docs/screenshots/dashboard.svg)
![Tree inventory](docs/screenshots/trees.svg)
![QR tag sheet](docs/screenshots/tags.svg)

Replace these SVGs with real screenshots in `docs/screenshots/` when ready.

## 🧱 Tech Stack
- 🎨 Frontend: React (Vite) + TypeScript + Tailwind CSS + D3
- 🧠 Backend: ASP.NET Core 8 Minimal API
- 🧰 Data: SQLite (EF Core Code-First migrations)

## 🧭 System Overview

```mermaid
flowchart LR
  UI[React + Vite UI] -->|Fetch API| API[ASP.NET Core Minimal API]
  API --> DB[(SQLite)]
  UI -->|Generate| QR[QR Tag Sheet]
  UI -->|Export| CSV[CSV Files]
```

```mermaid
sequenceDiagram
  participant U as User
  participant UI as React UI
  participant API as ASP.NET Core API
  participant DB as SQLite

  U->>UI: View dashboard
  UI->>API: GET /api/trees/summary
  API->>DB: Query Trees
  DB-->>API: Summary data
  API-->>UI: JSON response
  UI-->>U: Render KPIs + charts
```

## 🚀 Getting Started (Local)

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
The API runs on `http://localhost:5070` by default (see `HomesteadManager.Api/Properties/launchSettings.json`).

If you want HTTPS, trust the dev cert and run the https profile:
```bash
dotnet dev-certs https --trust
dotnet run --launch-profile https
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
VITE_API_BASE_URL=http://localhost:5070
VITE_QR_BASE_URL=http://localhost:5173/trees
```
Change these if you run the API on a different port or host.

## 🌱 Seed Data Customization
1) Copy `HomesteadManager.Api/Seed/seed.sample.json` to `HomesteadManager.Api/App_Data/seed.json`.
2) Edit the JSON with your real tree inventory and harvest logs.
3) If you already ran the API, delete `HomesteadManager.Api/App_Data/homestead.db` so seeding runs again.

## 📤 CSV Export
- Trees page: click **Export CSV** to download the inventory.
- Harvest page: click **Export CSV** to download the harvest log.

## 🏷️ QR Tags
- Visit the **Tags** page to generate labels.
- Filter by tree status and click **Print Tags** for a clean sheet.
- QR codes link back to the tree list with a treeId query string.

## 🧩 Project Structure
```
HomesteadManager.Api/   # ASP.NET Core API + EF Core SQLite
HomesteadManager.Web/   # React + Vite frontend
REQUIREMENTS.md         # Product requirements document
```

## 🔌 API Overview
- `GET /api/trees` - list trees
- `GET /api/trees/summary` - dashboard counts + graft success
- `POST /api/trees` - create tree
- `GET /api/harvests` - list harvest logs
- `GET /api/harvests/series` - monthly totals for charts
- `POST /api/harvests` - create harvest log

Swagger is enabled at `http://localhost:5070/swagger`.

## 💼 Why This Looks Good to a Hiring Manager
- Demonstrates full-stack fluency in modern React and ASP.NET Core
- Uses a clean, local-first architecture with EF Core migrations
- Models real-world data relationships (grafting, inventory, yield tracking)
- Includes analytics visuals instead of just CRUD tables

## ✨ Next Ideas
- Photo uploads for disease and growth tracking
- CSV import and bulk updates
- Azure SQL swap when you are ready to scale

---
Built to show practical, production-style engineering in a weekend-sized scope.
