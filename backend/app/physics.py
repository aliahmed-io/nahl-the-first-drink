"""Thermodynamic, hydraulic, and SWRO physics for the NAHL digital twin."""

from __future__ import annotations

import math

SEAWATER_DENSITY_KG_M3 = 1028.0  # Red Sea ~40 PSU salinity
SEAWATER_CP_J_KG_K = 3993.0
GRAVITY_M_S2 = 9.81
LIQUID_CAPTURE_FRACTION = 0.85
PUMP_EFFICIENCY = 0.72
DARCY_FRICTION_FACTOR = 0.015  # Large-bore HDPE pipe
HX_HEAD_LOSS_M = 4.5
STATIC_LIFT_M = 8.0
ELEC_AUX_FRACTION = 0.045  # UPS, PDU, rear-door fans (no electric chillers)
GULF_BASELINE_PUE = 1.50
INDUSTRY_WATER_L_PER_KWH = 0.84
SAUDI_WATER_L_PER_PERSON_DAY = 360.0


def compute_seawater_flow_m3_s(heat_mw: float, delta_t_k: float) -> float:
    """Compute required volumetric seawater flow rate in m³/s."""
    if delta_t_k <= 0.1:
        raise ValueError("delta_t_k must be positive")
    heat_watts = heat_mw * 1_000_000.0
    mass_flow_kg_s = heat_watts / (SEAWATER_CP_J_KG_K * delta_t_k)
    return mass_flow_kg_s / SEAWATER_DENSITY_KG_M3


def compute_pumping_power_mw(
    flow_m3_s: float,
    pipe_length_km: float,
    pipe_diameter_m: float,
) -> float:
    """Compute intake + HX pumping power in MW using Darcy-Weisbach head loss."""
    if flow_m3_s <= 0.0:
        return 0.0
    area_m2 = math.pi * (pipe_diameter_m / 2.0) ** 2
    velocity_m_s = flow_m3_s / area_m2
    length_m = pipe_length_km * 1000.0
    friction_head_m = (
        DARCY_FRICTION_FACTOR * (length_m / pipe_diameter_m) * (velocity_m_s**2) / (2.0 * GRAVITY_M_S2)
    )
    total_head_m = friction_head_m + STATIC_LIFT_M + HX_HEAD_LOSS_M
    hydraulic_watts = SEAWATER_DENSITY_KG_M3 * GRAVITY_M_S2 * flow_m3_s * total_head_m
    shaft_watts = hydraulic_watts / PUMP_EFFICIENCY
    return shaft_watts / 1_000_000.0


def compute_pue(
    effective_it_mw: float,
    pumping_mw: float,
    emergency_dry_cooler_mw: float = 0.0,
) -> float:
    """Compute instantaneous Power Usage Effectiveness (PUE)."""
    if effective_it_mw <= 0.0:
        return 1.0
    total_facility_mw = (
        effective_it_mw * (1.0 + ELEC_AUX_FRACTION) + pumping_mw + emergency_dry_cooler_mw
    )
    return total_facility_mw / effective_it_mw
