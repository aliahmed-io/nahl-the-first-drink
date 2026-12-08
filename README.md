# NAHL (نَهَل): The First Drink

**Live Demo:** https://nahl-first-drink.vercel.app
- Landing Page: https://nahl-first-drink.vercel.app/
- Interactive Digital Twin: https://nahl-first-drink.vercel.app/twin
- KSA Red Sea Satellite Map: https://nahl-first-drink.vercel.app/twin?tab=map
- Technical Competition Report: https://nahl-first-drink.vercel.app/report

**Team NAHL:**
- Mohammed Guail (`S24108974`)
- Rami Alazar (`S24109422`)
- Rawad Osabi (`S24109230`)
- Abdulrahman Al Shalhoub (`S24109270`)
- Ali Ahmed (`S24109004`)

NAHL is a digital twin and Model-Predictive Control (MPC) platform for cooling AI data centers with deep Red Sea seawater before that same water enters a reverse osmosis (RO) desalination plant.

In Arabic, *Nahl* means "the first drink." Deep seawater (~21 C from below 200 m) cools 100 MW of direct-to-chip AI racks through onshore Grade-2 titanium heat exchangers without chillers or cooling towers. The warmed seawater (~29 C) then feeds into an adjacent RO plant to produce drinking water (~90,000 m3/day, serving roughly 250,000 people), while brine returns through the plant's existing outfall.

## Pages and Screenshots

### 1. Landing Page (`/`)
Overview of NAHL (The First Drink), impact metrics for the 100 MW Rabigh reference campus, 5-step seawater cooling-to-desalination flow, and direct links to the Live Digital Twin, KSA Satellite Map, and Technical Report.

![Landing Page](docs/screenshots/00-landing-page.png)

### 2. KSA Red Sea Satellite Map (`/twin?tab=map`)
Interactive Leaflet map using Esri World Imagery satellite tiles across Saudi Arabia's Red Sea coast (NEOM Oxagon, Yanbu, Rabigh 3/4, Jeddah, Shuqaiq 3). Displays clickable offshore cooling/HAB zones, AI Data Center campuses, RO desalination plants, -200 m deep intake pipelines, and a slide-out site inspector drawer with one-click report export.

![KSA Red Sea Satellite Map](docs/screenshots/02-ksa-satellite-map.png)

### 3. Technical Report Portal (`/report`)
Full updated competition documentation with a sticky Table of Contents sidebar, thermodynamic and Darcy-Weisbach equations, SciPy 6-hour SLSQP MPC formulation, site ranking table, Vision 2030 scaling, risk matrix, evidence ledger, and Print / Save PDF button.

![Technical Report Portal](docs/screenshots/08-technical-report.png)

### 4. Live Twin (Nominal Operation - `/twin`)
Shows the 5-stage thermal flow (Deep Intake, Titanium HX, 100 MW AI Hall, RO Desalination Guard, City Supply), KPI cards with hover telemetry popovers, 24-hour trajectory chart, AI Co-Pilot log, power/water comparison against a 1.50 PUE Gulf chiller baseline, 12-pod compute map, and traceable operator diagnostics.

![Live Twin](docs/screenshots/01-live-twin.png)

### 5. Heatwave Stress Test (MPC vs. Uncontrolled Baseline)
Demonstrates the 6-hour receding-horizon SciPy SLSQP optimizer keeping RO feed below the 35.0 C hard cap while the dashed uncontrolled ("No AI") curve crosses into the RO membrane damage zone.

![Heatwave Stress Test](docs/screenshots/02-heatwave-guard.png)

### 3. Site and Bathymetry Explorer
Compares five Red Sea coastal sites (Rabigh 3/4, NEOM Oxagon, Yanbu, Jeddah, Shuqaiq 3) using a lat/lon projected Red Sea map, a 0 to 15 km seabed drop-off profile, a 0 to 300 m summer/winter thermocline chart, and live Darcy-Weisbach pipe length and diameter sliders.

![Site and Bathymetry](docs/screenshots/03-site-bathymetry.png)

### 4. Algal Bloom Intel
Tracks seasonal Red Sea Chlorophyll-a (Chl-a) risk across the Dec to Mar bloom window and shows how deep 200 m intake and pre-emptive GPU checkpoint caps protect RO pretreatment.

![Algal Bloom Intel](docs/screenshots/04-algal-bloom-intel.png)

### 5. Vision 2030 Scale and ROI Calculator
Scales deployment from the 100 MW Rabigh pilot to the 1.5 GW Saudi 2030 target and 19 GW theoretical national ceiling, paired with a 100 MW CAPEX and 10-year OpEx payback calculator (deep intake pipe cost per km, titanium HX, electricity tariff, and avoided chiller CAPEX).

![Vision 2030 and ROI](docs/screenshots/05-vision-2030-roi.png)

### 6. Judge Audit and Evidence Ledger
Tags every engineering number from the competition report as Sourced, Assumption, or Modeled, includes answers to six expected judge questions, and provides a one-click Print / Save Judge Brief (PDF) button.

![Judge Audit](docs/screenshots/06-judge-audit.png)

### 7. Bilingual Arabic RTL Support
Full right-to-left Arabic interface (`dir="rtl"`) with IBM Plex Sans Arabic typography and localized telemetry labels.

![Arabic RTL View](docs/screenshots/07-arabic-rtl.png)

## Included Features

### Backend (`backend/` - Python 3.12 + FastAPI + SciPy)
- **Thermodynamics and Hydraulics (`app/physics.py`)**: Direct-to-chip 85% liquid heat capture, Red Sea seawater density (1028 kg/m3) and specific heat (3993 J/kg*K), Darcy-Weisbach pipe friction head loss, pumping MW, and facility PUE.
- **6-Hour Receding-Horizon MPC Solver (`app/mpc.py`)**: Uses `scipy.optimize.minimize` (SLSQP) at every hour over a 6-hour lookahead horizon to minimize GPU throttling, cold-bypass pumping, and actuator ramp rates subject to `T_feed <= 35.0 C` and HAB pretreatment limits.
- **Fault Scenarios**: Supports `normal`, `heatwave`, `hab_bloom`, and `ro_trip` (unplanned RO plant shutdown with 70% GPU checkpoint cap and outfall bypass).
- **Live Red Sea Marine Telemetry (`app/marine.py`)**: Queries the Open-Meteo Marine API at each site's real coordinates (Rabigh 22.80 N, 39.03 E; NEOM 28.05 N, 34.82 E, etc.) with automatic offline climatology fallback.
- **Traceable Diagnostics**: Emits structured operator evidence findings (membrane margin, hydraulic head, HAB bloom guard, RO trip fail-safe) and first-check recommendations.
- **API Endpoints (`app/main.py`)**:
  - `GET /health`
  - `GET /api/sites`
  - `GET /api/marine/{site_id}`
  - `GET /api/audit`
  - `POST /api/simulate`

### Frontend (`frontend/` - Next.js 16 + TypeScript Strict + Tailwind CSS v4)
- **Guided 60-Second Pitch Tour (`JudgeTourBanner.tsx`)**: Four clickable steps that walk through nominal operation, heatwave protection, RO plant trip fail-safe, and Vision 2030 scaling.
- **Hover-Progressive Telemetry**: Clean KPI cards, 5-stage thermal flow cards, 12 AI compute pods, map pins, thermocline points, and 24-hour chart crosshairs reveal detailed metrics on hover.
- **Counterfactual Comparison**: Plots the controlled NAHL MPC temperature curve against an uncontrolled ("No AI") baseline and shades the >35 C RO membrane danger zone.
- **Data Exports**: One-click 24-hour CSV telemetry export (`EnergyAndDiagnostics.tsx`) and Print / Save Judge Brief PDF (`HabAndAuditViews.tsx`).
- **Themes and Localization**: Daylight coastal default mode, Night Console dark mode toggle, and English / Arabic RTL switch.
- **Server-Side Proxy with Fallback**: Next.js Route Handlers (`/api/simulate`, `/api/sites`) forward requests to FastAPI and fall back to a deterministic TypeScript physics mirror (`src/lib/physics-fallback.ts`) if the Python server is offline.

## Project Structure

```text
d:\nahl team\
  backend\
    app\
      main.py          FastAPI server and endpoints
      marine.py        Live Open-Meteo Red Sea marine client
      models.py        Pydantic v2 request, response, and diagnostic schemas
      mpc.py           6-hour SciPy SLSQP receding-horizon MPC engine
      physics.py       Thermal balance, Darcy-Weisbach head loss, PUE
      sites.py         5 Red Sea site profiles and Section 2 audit ledger
    tests\
      test_physics_and_mpc.py
  frontend\
    src\
      app\
        api\simulate\route.ts
        api\sites\route.ts
        globals.css
        layout.tsx
        page.tsx
      components\
        CrossSectionStage.tsx
        EnergyAndDiagnostics.tsx
        HabAndAuditViews.tsx
        JudgeTourBanner.tsx
        NahlConsole.tsx
        SitesExplorer.tsx
        TelemetryTimeline.tsx
        Vision2030AndRoi.tsx
      lib\
        i18n.ts
        physics-fallback.ts
        types.ts
      styles\
        tokens.ts
  docs\
    screenshots\       Captured screenshots of all views
```

## Running Locally

### 1. Start the Python Backend (Port 8000)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000
```

### 2. Start the Next.js Frontend (Port 3000)
```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000` in your browser. FastAPI interactive docs are available at `http://127.0.0.1:8000/docs`.

## Verification Commands

### Backend
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\mypy.exe app --ignore-missing-imports
```

### Frontend
```powershell
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```
