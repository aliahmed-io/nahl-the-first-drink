"""Unit and invariant tests for the NAHL physics & MPC co-pilot."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models import SimulationRequest
from app.mpc import RO_HARD_CAP_C, run_simulation
from app.physics import compute_pumping_power_mw, compute_seawater_flow_m3_s
from app.sites import SITES

client = TestClient(app)


def test_seawater_flow_matches_85mw_reference() -> None:
    """100 MW IT (85 MW liquid) at 8 K rise should require ~2.59 m³/s."""
    flow = compute_seawater_flow_m3_s(heat_mw=85.0, delta_t_k=8.0)
    assert 2.50 <= flow <= 2.70


def test_pumping_power_increases_with_pipe_length() -> None:
    """Longer deep intake pipe must strictly increase Darcy-Weisbach pumping power."""
    short_mw = compute_pumping_power_mw(flow_m3_s=2.6, pipe_length_km=3.0, pipe_diameter_m=1.8)
    long_mw = compute_pumping_power_mw(flow_m3_s=2.6, pipe_length_km=12.0, pipe_diameter_m=1.8)
    assert long_mw > short_mw > 0.3


@pytest.mark.parametrize("site_id", list(SITES.keys()))
@pytest.mark.parametrize("scenario", ["normal", "heatwave", "hab_bloom", "ro_trip"])
def test_mpc_never_violates_35c_ro_cap(site_id: str, scenario: str) -> None:
    """MPC must maintain zero RO feed thermal violations (>35 °C) across all sites & faults."""
    res = run_simulation(SimulationRequest(site_id=site_id, scenario=scenario))  # type: ignore[arg-type]
    assert len(res.hourly) == 24
    assert res.summary.thermal_violations == 0
    assert res.summary.max_ro_feed_c <= RO_HARD_CAP_C


def test_ro_trip_activates_gpu_checkpoint_cap() -> None:
    """During an RO plant trip (13:00-16:00), MPC must throttle GPUs and zero drinking output."""
    res = run_simulation(SimulationRequest(site_id="rabigh", scenario="ro_trip"))
    trip_hours = [h for h in res.hourly if 13 <= h.hour <= 16]
    assert all(not h.ro_plant_online for h in trip_hours)
    assert all(h.gpu_cap_pct < 100.0 for h in trip_hours)
    assert all(h.drinking_water_m3_hr == 0.0 for h in trip_hours)


def test_api_endpoints() -> None:
    """FastAPI endpoints return valid 200 responses."""
    assert client.get("/health").status_code == 200
    sites_resp = client.get("/api/sites")
    assert sites_resp.status_code == 200
    assert len(sites_resp.json()) == 5

    sim_resp = client.post("/api/simulate", json={"site_id": "rabigh", "scenario": "normal"})
    assert sim_resp.status_code == 200
    data = sim_resp.json()
    assert data["summary"]["avg_pue"] < 1.10
