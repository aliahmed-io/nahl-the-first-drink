"""Pydantic v2 schemas for the NAHL Digital Twin & MPC Engine."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

ScenarioType = Literal["normal", "heatwave", "hab_bloom", "ro_trip"]
EvidenceType = Literal["Sourced", "Assumption", "Modeled"]


class SiteProfile(BaseModel):
    """Coastal Red Sea desalination + data-center co-location site."""

    id: str
    name_en: str
    name_ar: str
    ro_plant_name: str
    ro_capacity_m3_day: int
    ro_recovery_ratio: float = Field(ge=0.3, le=0.55)
    distance_to_200m_km: float = Field(gt=0)
    deep_temp_winter_c: float
    deep_temp_summer_c: float
    surface_temp_peak_c: float
    recommended_pipe_diameter_m: float = Field(gt=0.5)
    partner_ecosystem: str
    hab_peak_chl_a_mg_m3: float
    ncec_delta_t_limit_c: float
    notes_en: str
    notes_ar: str


class SimulationRequest(BaseModel):
    """Input parameters for a 24-hour NAHL digital twin run."""

    site_id: str = "rabigh"
    scenario: ScenarioType = "normal"
    it_load_mw: float = Field(default=100.0, ge=10.0, le=500.0)
    pipe_length_km: float | None = Field(default=None, ge=0.5, le=25.0)
    pipe_diameter_m: float | None = Field(default=None, ge=0.8, le=3.0)
    ro_recovery_ratio: float | None = Field(default=None, ge=0.3, le=0.55)
    ambient_season: Literal["summer", "winter"] = "summer"


class HourlyStep(BaseModel):
    """Single hour of simulated thermal, hydraulic, and MPC state."""

    hour: int = Field(ge=0, le=23)
    time_label: str
    it_load_mw: float
    gpu_cap_pct: float
    effective_it_mw: float
    seawater_intake_temp_c: float
    seawater_flow_m3_s: float
    blend_flow_m3_s: float
    hx_approach_k: float
    coolant_supply_c: float
    ro_feed_temp_c: float
    uncontrolled_ro_feed_c: float
    ro_cap_c: float = 35.0
    chl_a_mg_m3: float
    hab_risk_score: float = Field(ge=0.0, le=1.0)
    pumping_power_mw: float
    pue: float
    drinking_water_m3_hr: float
    brine_outfall_m3_hr: float
    ro_plant_online: bool
    mpc_action: str
    mpc_action_ar: str
    alert_level: Literal["nominal", "advisory", "guard_active"]


class DiagnosticFinding(BaseModel):
    """CanovaTwin-inspired traceable fault & evidence diagnostic."""

    id: str
    title_en: str
    title_ar: str
    severity: Literal["nominal", "advisory", "critical_guarded"]
    evidence_en: str
    evidence_ar: str
    first_check_en: str
    first_check_ar: str


class SimulationSummary(BaseModel):
    """Aggregate 24-hour KPIs and Gulf chiller baseline comparison."""

    site_id: str
    scenario: ScenarioType
    pipe_length_km: float
    pipe_diameter_m: float
    avg_pue: float
    peak_pue: float
    gulf_baseline_pue: float = 1.50
    wue_l_per_kwh: float = 0.0
    gulf_baseline_wue_l_per_kwh: float = 0.84
    avg_pumping_mw: float
    avg_aux_mw: float
    avg_effective_it_mw: float
    deferred_workload_mwh: float
    max_ro_feed_c: float
    thermal_violations: int
    daily_drinking_water_m3: float
    people_served_estimate: int
    annual_electricity_saved_gwh: float
    annual_water_not_evaporated_m3: float
    share_of_plant_intake_pct: float
    ncec_compliant: bool


class SimulationResponse(BaseModel):
    """Complete simulation payload returned to the Next.js control room."""

    site: SiteProfile
    summary: SimulationSummary
    diagnostics: list[DiagnosticFinding]
    hourly: list[HourlyStep]


class AuditLedgerItem(BaseModel):
    """Evidence-tagged engineering figure matching Section 2 of NAHL Brief."""

    id: str
    metric_en: str
    metric_ar: str
    value: str
    evidence_type: EvidenceType
    basis: str
    judge_note: str
