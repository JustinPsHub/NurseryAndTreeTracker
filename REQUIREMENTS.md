# Project Name: HomesteadManager

## 1. Executive Summary
A local-first Single Page Application (SPA) that helps small-scale homesteaders track nursery inventory, graft lineage, and harvest yields. The application runs entirely on localhost with a file-based database for zero ongoing cost.

## 2. Technical Stack Requirements
- **Frontend:** React (Vite) + TypeScript
- **UI Library:** Tailwind CSS
- **Backend API:** ASP.NET Core 8 Minimal API
- **Database:** SQLite via Entity Framework Core
- **Deployment:** Localhost execution; no cloud dependencies

## 3. Core Functional Requirements (MVP)

### Feature Module A: Nursery & Tree Tracker
**User Story:** As a nursery owner, I want to track individual trees so I can monitor growth and graft history.

**Requirements:**
- CRUD operations for `Trees` (Species, Variety, PlantingDate, Location)
- Grafting details: record `Rootstock` and `Scion` for each tree
- Status toggles: mark a tree as Nursery, Field, Sold, or Dead

### Feature Module B: Harvest Journal
**User Story:** As a homesteader, I want to log daily/weekly harvests to analyze productivity over time.

**Requirements:**
- Quick-entry form for common items (Eggs, Black Walnuts, Produce)
- Date picker defaulting to today
- Notes field for qualitative data (e.g., "Heavy rain, walnuts wet")

### Feature Module C: Dashboard Analytics
**User Story:** As a user, I want a visual overview of the homestead upon logging in.

**Requirements:**
- Card: Total Trees Managed
- Card: Graft Success Rate
- Chart: Monthly egg production or walnut yield

### Feature Module D: Exports & Labels
**User Story:** As a user, I want portable outputs I can share or print.

**Requirements:**
- Export Trees and Harvest Logs to CSV
- Generate printable QR tag sheets that link back to tree records

## 4. Data Model (Schema)

### Table: `Trees`
- `Id` (int, PK)
- `Species` (string)
- `Variety` (string)
- `Rootstock` (string, nullable)
- `Scion` (string, nullable)
- `Location` (string, nullable)
- `DatePlanted` (DateTime)
- `IsGrafted` (bool)
- `GraftStatus` (Enum: None, Pending, Successful, Failed)
- `Status` (Enum: Nursery, Field, Sold, Dead)

### Table: `HarvestLogs`
- `Id` (int, PK)
- `HarvestDate` (DateTime)
- `ItemName` (string)
- `Quantity` (double)
- `Unit` (string)
- `Notes` (string, nullable)

## 5. Non-Functional Requirements
- **Code Quality:** EF Core code-first migrations generate the SQLite file (`homestead.db`) automatically on startup if it doesn't exist.
- **Documentation:** README includes setup steps for `npm install` and `dotnet run`.
- **Performance:** Dashboard loads in under 1 second on localhost.

## 6. Future Roadmap (Post-MVP)
- Photo upload tracking for disease or growth
- Cloud database swap for scale
