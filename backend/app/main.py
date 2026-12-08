"""FastAPI entrypoint for the NAHL Digital Twin & MPC Engine."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.marine import MarineTelemetry, fetch_red_sea_marine
from app.models import (
    AuditLedgerItem,
    SimulationRequest,
    SimulationResponse,
    SiteProfile,
)
from app.mpc import run_simulation
from app.sites import AUDIT_LEDGER, SITES

app = FastAPI(
    title="NAHL Digital Twin & MPC Engine",
    version="1.1.0",
    description="Physics-grounded co-simulation of Red Sea deep-water AI cooling and SWRO desalination.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    """Liveness probe."""
    return {"status": "ok", "service": "nahl-digital-twin", "mpc": "scipy-slsqp-6h"}


@app.get("/api/sites", response_model=list[SiteProfile])
def list_sites() -> list[SiteProfile]:
    """Return all 5 Red Sea candidate sites."""
    return list(SITES.values())


@app.get("/api/marine/{site_id}", response_model=MarineTelemetry)
def get_marine_telemetry(site_id: str) -> MarineTelemetry:
    """Return live Open-Meteo Red Sea marine telemetry for a site (with offline fallback)."""
    site = SITES.get(site_id)
    if site is None:
        raise HTTPException(status_code=404, detail=f"Unknown site_id: {site_id}")
    return fetch_red_sea_marine(site_id, fallback_sst_c=site.surface_temp_peak_c - 4.0)


@app.get("/api/audit", response_model=list[AuditLedgerItem])
def get_audit_ledger() -> list[AuditLedgerItem]:
    """Return the Section 2 evidence-tagged engineering ledger."""
    return AUDIT_LEDGER


@app.post("/api/simulate", response_model=SimulationResponse)
def simulate(req: SimulationRequest) -> SimulationResponse:
    """Run a 24-hour NAHL digital twin + receding-horizon SciPy MPC simulation."""
    try:
        return run_simulation(req)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
