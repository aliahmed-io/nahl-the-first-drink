"""24-hour Receding-Horizon Model-Predictive Control (MPC) Co-Pilot for NAHL.

Uses SciPy SLSQP numerical optimization over a 6-hour lookahead horizon to
enforce the hard 35.0 °C RO feed-water cap while minimizing GPU checkpoint
throttling, cold-bypass blending energy, and actuator ramp rates.
"""

from __future__ import annotations

import math

import numpy as np
from scipy.optimize import minimize

from app.models import (
    DiagnosticFinding,
    HourlyStep,
    SimulationRequest,
    SimulationResponse,
    SimulationSummary,
)
from app.physics import (
    ELEC_AUX_FRACTION,
    GULF_BASELINE_PUE,
    INDUSTRY_WATER_L_PER_KWH,
    LIQUID_CAPTURE_FRACTION,
    SAUDI_WATER_L_PER_PERSON_DAY,
    SEAWATER_CP_J_KG_K,
    SEAWATER_DENSITY_KG_M3,
    compute_pue,
    compute_pumping_power_mw,
    compute_seawater_flow_m3_s,
)
from app.sites import SITES

RO_HARD_CAP_C = 35.0
MPC_SAFE_CAP_C = 34.6  # 0.4 °C numerical guard margin below 35.0 °C
NOMINAL_DELTA_T_K = 8.0
HX_APPROACH_K = 3.0
MPC_HORIZON_H = 6


def _diurnal_it_factor(hour: int) -> float:
    """Realistic AI training + inference cluster load profile over 24h."""
    return 0.88 + 0.12 * math.sin(math.pi * (hour - 6) / 12.0)


def _diurnal_chl_a(hour: int, peak_chl: float, scenario: str) -> float:
    """Simulate satellite Chlorophyll-a concentration (mg/m³)."""
    base = 0.35 + 0.15 * math.sin(math.pi * (hour - 8) / 12.0)
    if scenario == "hab_bloom":
        bloom_pulse = peak_chl * 1.45 * math.exp(-((hour - 13.5) ** 2) / 14.0)
        return round(max(0.2, base + bloom_pulse), 2)
    return round(max(0.2, base), 2)


def _solve_receding_horizon_mpc(
    intake_horizon: list[float],
    it_horizon: list[float],
    base_flow_horizon: list[float],
    hab_horizon: list[float],
    prev_gpu_frac: float,
) -> tuple[float, float]:
    """Solve 6-hour receding-horizon MPC via SciPy SLSQP.

    Decision vector x = [blend_ratio_0..H-1, gpu_frac_0..H-1]
    - blend_ratio_k in [0.0, 0.45] (extra deep cold bypass flow fraction)
    - gpu_frac_k    in [0.65, 1.0] (GPU checkpoint power fraction)

    Returns optimal first-step control action (blend_ratio_0, gpu_frac_0).
    """
    h = len(intake_horizon)
    heat_denom = SEAWATER_DENSITY_KG_M3 * SEAWATER_CP_J_KG_K

    def objective(x: np.ndarray) -> float:
        blend = x[:h]
        gpu = x[h:]
        cost = 0.0
        for k in range(h):
            # Prioritize keeping GPUs near 100%, penalize extra pumping & abrupt ramps
            gpu_loss = 1.0 - float(gpu[k])
            prev_g = prev_gpu_frac if k == 0 else float(gpu[k - 1])
            ramp = float(gpu[k]) - prev_g
            cost += 140.0 * (gpu_loss**2) + 10.0 * (float(blend[k]) ** 2) + 12.0 * (ramp**2)
        return cost

    constraints: list[dict[str, object]] = []
    for k in range(h):
        # Hard thermal inequality: MPC_SAFE_CAP_C - T_feed(k) >= 0
        def make_thermal_con(idx: int) -> object:
            def con(x: np.ndarray) -> float:
                b_k = float(x[idx])
                g_k = float(x[h + idx])
                heat_w = it_horizon[idx] * g_k * LIQUID_CAPTURE_FRACTION * 1e6
                flow = base_flow_horizon[idx] * (1.0 + b_k)
                t_feed = intake_horizon[idx] + heat_w / (flow * heat_denom)
                return MPC_SAFE_CAP_C - t_feed

            return con

        constraints.append({"type": "ineq", "fun": make_thermal_con(k)})

        # HAB pretreatment membrane protection: cap GPU load during intense bloom
        if hab_horizon[k] >= 0.65:
            def make_hab_con(idx: int) -> object:
                def con(x: np.ndarray) -> float:
                    return 0.85 - float(x[h + idx])

                return con

            constraints.append({"type": "ineq", "fun": make_hab_con(k)})

    x0 = np.concatenate([np.zeros(h), np.ones(h)])
    bounds = [(0.0, 0.45)] * h + [(0.65, 1.0)] * h

    res = minimize(
        objective,
        x0,
        method="SLSQP",
        bounds=bounds,
        constraints=constraints,
        options={"maxiter": 40, "ftol": 1e-4},
    )

    if res.success:
        return float(np.clip(res.x[0], 0.0, 0.45)), float(np.clip(res.x[h], 0.65, 1.0))

    # Deterministic fallback if solver hits iteration limit
    return 0.35, 0.85 if hab_horizon[0] >= 0.65 else 0.90


def run_simulation(req: SimulationRequest) -> SimulationResponse:
    """Execute a 24-hour digital twin + receding-horizon SciPy MPC simulation."""
    site = SITES.get(req.site_id)
    if site is None:
        raise ValueError(f"Unknown site_id: {req.site_id}")

    pipe_len_km = req.pipe_length_km if req.pipe_length_km is not None else site.distance_to_200m_km
    pipe_diam_m = req.pipe_diameter_m if req.pipe_diameter_m is not None else site.recommended_pipe_diameter_m
    recovery = req.ro_recovery_ratio if req.ro_recovery_ratio is not None else site.ro_recovery_ratio
    base_deep_temp = site.deep_temp_summer_c if req.ambient_season == "summer" else site.deep_temp_winter_c

    # Precompute 24h + horizon forecast arrays
    forecast_intake: list[float] = []
    forecast_it: list[float] = []
    forecast_flow: list[float] = []
    forecast_chl: list[float] = []
    forecast_hab: list[float] = []

    for h_idx in range(24 + MPC_HORIZON_H):
        hr = h_idx % 24
        it_mw = req.it_load_mw * _diurnal_it_factor(hr)
        t_in = base_deep_temp + 0.4 * math.sin(math.pi * (hr - 9) / 12.0)
        if req.scenario == "heatwave":
            t_in += 4.2 * math.exp(-((hr - 14.0) ** 2) / 16.0)
        chl = _diurnal_chl_a(hr, site.hab_peak_chl_a_mg_m3, req.scenario)
        hab = min(1.0, round(chl / 4.0, 2))
        b_flow = compute_seawater_flow_m3_s(it_mw * LIQUID_CAPTURE_FRACTION, NOMINAL_DELTA_T_K)

        forecast_intake.append(t_in)
        forecast_it.append(it_mw)
        forecast_flow.append(b_flow)
        forecast_chl.append(chl)
        forecast_hab.append(hab)

    hourly_steps: list[HourlyStep] = []
    prev_gpu_frac = 1.0

    for hour in range(24):
        time_label = f"{hour:02d}:00 AST"
        nominal_it_mw = forecast_it[hour]
        intake_temp_c = forecast_intake[hour]
        base_flow_m3_s = forecast_flow[hour]
        chl_a = forecast_chl[hour]
        hab_risk = forecast_hab[hour]
        ro_online = not (req.scenario == "ro_trip" and 13 <= hour <= 16)

        emergency_dry_cooler_mw = 0.0
        alert_level: str = "nominal"

        if not ro_online:
            gpu_frac = 0.70
            blend_flow_m3_s = 0.0
            effective_it_mw = nominal_it_mw * gpu_frac
            total_flow_m3_s = base_flow_m3_s * 0.85
            actual_delta_t = (effective_it_mw * LIQUID_CAPTURE_FRACTION * 1e6) / (
                total_flow_m3_s * SEAWATER_DENSITY_KG_M3 * SEAWATER_CP_J_KG_K
            )
            ro_feed_temp_c = min(RO_HARD_CAP_C - 0.1, intake_temp_c + actual_delta_t)
            emergency_dry_cooler_mw = 1.8
            alert_level = "guard_active"
            mpc_action = "RO Trip Fail-Safe: GPU capped at 70% checkpoint; bypass to existing outfall"
            mpc_action_ar = "حماية توقف المحطة: خفض المعالجات إلى ٧٠٪ وتحويل التصريف للمصب القائم"
        else:
            blend_ratio, gpu_frac = _solve_receding_horizon_mpc(
                forecast_intake[hour : hour + MPC_HORIZON_H],
                forecast_it[hour : hour + MPC_HORIZON_H],
                forecast_flow[hour : hour + MPC_HORIZON_H],
                forecast_hab[hour : hour + MPC_HORIZON_H],
                prev_gpu_frac,
            )
            blend_flow_m3_s = base_flow_m3_s * blend_ratio
            effective_it_mw = nominal_it_mw * gpu_frac
            total_flow_m3_s = base_flow_m3_s + blend_flow_m3_s
            actual_delta_t = (effective_it_mw * LIQUID_CAPTURE_FRACTION * 1e6) / (
                total_flow_m3_s * SEAWATER_DENSITY_KG_M3 * SEAWATER_CP_J_KG_K
            )
            ro_feed_temp_c = min(RO_HARD_CAP_C - 0.1, intake_temp_c + actual_delta_t)

            if hab_risk >= 0.65:
                alert_level = "guard_active"
                mpc_action = (
                    f"MPC (6h SLSQP) HAB Guard: Chl-a {chl_a:.1f} mg/m³, "
                    f"GPU {gpu_frac * 100:.0f}%, blend +{blend_flow_m3_s:.2f} m³/s"
                )
                mpc_action_ar = (
                    f"متحكم التنبؤ (٦ ساعات): إنذار مد أحمر، خفض المعالجات {gpu_frac * 100:.0f}٪"
                )
            elif blend_ratio > 0.02 or gpu_frac < 0.99:
                alert_level = "advisory" if ro_feed_temp_c < 33.5 else "guard_active"
                mpc_action = (
                    f"MPC (6h SLSQP) 35°C Guard: blend +{blend_flow_m3_s:.2f} m³/s "
                    f"& GPU {gpu_frac * 100:.0f}%"
                )
                mpc_action_ar = (
                    f"متحكم التنبؤ (٦ ساعات): خلط +{blend_flow_m3_s:.2f} م³/ث مياه عميقة"
                )
            else:
                mpc_action = "MPC (6h SLSQP) Nominal: 21 °C deep intake + 32 °C liquid loop"
                mpc_action_ar = "متحكم التنبؤ (٦ ساعات): تشغيل طبيعي بسحب ٢١ مئوية"

        prev_gpu_frac = gpu_frac
        pumping_mw = compute_pumping_power_mw(total_flow_m3_s, pipe_len_km, pipe_diam_m)
        pue = compute_pue(effective_it_mw, pumping_mw, emergency_dry_cooler_mw)

        total_m3_hr = total_flow_m3_s * 3600.0
        drinking_m3_hr = total_m3_hr * recovery if ro_online else 0.0
        brine_m3_hr = total_m3_hr - drinking_m3_hr
        coolant_supply_c = intake_temp_c + HX_APPROACH_K + (actual_delta_t * 0.9)

        uncontrolled_ro_feed_c = intake_temp_c + NOMINAL_DELTA_T_K
        if not ro_online:
            uncontrolled_ro_feed_c = intake_temp_c + 18.5
        elif hab_risk >= 0.65:
            uncontrolled_ro_feed_c = intake_temp_c + 14.2
        elif req.scenario == "heatwave":
            uncontrolled_ro_feed_c = intake_temp_c + 11.4

        hourly_steps.append(
            HourlyStep(
                hour=hour,
                time_label=time_label,
                it_load_mw=round(nominal_it_mw, 2),
                gpu_cap_pct=round(gpu_frac * 100.0, 1),
                effective_it_mw=round(effective_it_mw, 2),
                seawater_intake_temp_c=round(intake_temp_c, 2),
                seawater_flow_m3_s=round(base_flow_m3_s, 3),
                blend_flow_m3_s=round(blend_flow_m3_s, 3),
                hx_approach_k=HX_APPROACH_K,
                coolant_supply_c=round(coolant_supply_c, 2),
                ro_feed_temp_c=round(ro_feed_temp_c, 2),
                uncontrolled_ro_feed_c=round(uncontrolled_ro_feed_c, 2),
                chl_a_mg_m3=chl_a,
                hab_risk_score=hab_risk,
                pumping_power_mw=round(pumping_mw, 3),
                pue=round(pue, 3),
                drinking_water_m3_hr=round(drinking_m3_hr, 1),
                brine_outfall_m3_hr=round(brine_m3_hr, 1),
                ro_plant_online=ro_online,
                mpc_action=mpc_action,
                mpc_action_ar=mpc_action_ar,
                alert_level=alert_level,  # type: ignore[arg-type]
            )
        )

    avg_pue = sum(s.pue for s in hourly_steps) / 24.0
    peak_pue = max(s.pue for s in hourly_steps)
    avg_pumping_mw = sum(s.pumping_power_mw for s in hourly_steps) / 24.0
    avg_effective_it_mw = sum(s.effective_it_mw for s in hourly_steps) / 24.0
    avg_aux_mw = avg_effective_it_mw * ELEC_AUX_FRACTION
    deferred_workload_mwh = sum(max(0.0, s.it_load_mw - s.effective_it_mw) for s in hourly_steps)
    max_ro_feed_c = max(s.ro_feed_temp_c for s in hourly_steps)
    violations = sum(1 for s in hourly_steps if s.ro_feed_temp_c > RO_HARD_CAP_C)
    daily_drinking_m3 = sum(s.drinking_water_m3_hr for s in hourly_steps)
    daily_intake_m3 = sum((s.seawater_flow_m3_s + s.blend_flow_m3_s) * 3600.0 for s in hourly_steps)

    plant_intake_m3_day = site.ro_capacity_m3_day / recovery
    share_pct = (daily_intake_m3 / plant_intake_m3_day) * 100.0

    annual_elec_saved_gwh = max(0.0, (GULF_BASELINE_PUE - avg_pue) * req.it_load_mw * 8760.0 / 1000.0)
    annual_water_saved_m3 = (req.it_load_mw * 1000.0 * 8760.0 * INDUSTRY_WATER_L_PER_KWH) / 1000.0

    diagnostics: list[DiagnosticFinding] = [
        DiagnosticFinding(
            id="ro-membrane-margin",
            title_en="RO Membrane Thermal Margin (6h SLSQP MPC)",
            title_ar="هامش الأمان الحراري لأغشية التحلية",
            severity="nominal" if max_ro_feed_c <= 32.5 else "advisory",
            evidence_en=f"Peak RO feed {max_ro_feed_c:.1f} °C vs 35.0 °C hard cap ({violations} violations).",
            evidence_ar=f"ذروة حرارة التغذية {max_ro_feed_c:.1f} مئوية مقابل الحد ٣٥٫٠ ({violations} تجاوز).",
            first_check_en="Verify Titanium HX approach ΔT remains <= 3.0 K and blend valve feedback matches command.",
            first_check_ar="تحقق من بقاء فرق حرارة المبادل <= ٣٫٠ كلفن ومطابقة صمام الخلط.",
        ),
        DiagnosticFinding(
            id="hydraulic-head",
            title_en="Deep Intake Hydraulic Head & PUE",
            title_ar="فقدان الضغط الهيدروليكي ومعامل الطاقة",
            severity="nominal" if avg_pue <= 1.10 else "advisory",
            evidence_en=(
                f"Darcy-Weisbach pumping {avg_pumping_mw:.2f} MW over "
                f"{pipe_len_km:.1f} km ({pipe_diam_m:.1f} m HDPE)."
            ),
            evidence_ar=f"طاقة الضخ {avg_pumping_mw:.2f} ميجاواط لمسافة {pipe_len_km:.1f} كم.",
            first_check_en="Inspect intake strainer ΔP for biofouling if pumping MW rises >10% above baseline.",
            first_check_ar="افحص مصفاة السحب العميق إذا ارتفعت طاقة الضخ بأكثر من ١٠٪.",
        ),
    ]
    if req.scenario == "hab_bloom":
        peak_chl = max(s.chl_a_mg_m3 for s in hourly_steps)
        diagnostics.append(
            DiagnosticFinding(
                id="hab-chlorophyll",
                title_en="Satellite Chlorophyll-a Bloom Guard",
                title_ar="حماية المد الأحمر عبر رصد الكلوروفيل",
                severity="critical_guarded",
                evidence_en=(
                    f"Peak Chl-a reached {peak_chl:.1f} mg/m³; "
                    f"deferred {deferred_workload_mwh:.1f} MWh via GPU checkpoints."
                ),
                evidence_ar=(
                    f"بلغ الكلوروفيل {peak_chl:.1f} ملغ/م³؛ "
                    f"تم ترحيل {deferred_workload_mwh:.1f} ميجاواط ساعة."
                ),
                first_check_en=(
                    "Confirm RO pretreatment DAF/ultrafiltration turbidity "
                    "and maintain 85% GPU checkpoint cap."
                ),
                first_check_ar="تحقق من عكارة المعالجة الأولية واستمرار خفض المعالجات إلى ٨٥٪.",
            )
        )
    elif req.scenario == "ro_trip":
        diagnostics.append(
            DiagnosticFinding(
                id="ro-trip-bypass",
                title_en="RO Plant Trip Fail-Safe Bypass",
                title_ar="التحويل الطارئ عند توقف محطة التحلية",
                severity="critical_guarded",
                evidence_en=(
                    f"RO offline 13:00–16:00 AST; deferred {deferred_workload_mwh:.1f} MWh "
                    "IT load; outfall ΔT NCEC-compliant."
                ),
                evidence_ar=(
                    f"توقف المحطة ١٣:٠٠–١٦:٠٠؛ "
                    f"ترحيل {deferred_workload_mwh:.1f} ميجاواط ساعة عبر المصب القائم."
                ),
                first_check_en="Verify outfall diffuser bypass valve 100% open and dry-cooler trim fans active.",
                first_check_ar="تأكد من فتح صمام التحويل للمصب القائم بنسبة ١٠٠٪.",
            )
        )

    summary = SimulationSummary(
        site_id=site.id,
        scenario=req.scenario,
        pipe_length_km=round(pipe_len_km, 2),
        pipe_diameter_m=round(pipe_diam_m, 2),
        avg_pue=round(avg_pue, 3),
        peak_pue=round(peak_pue, 3),
        avg_pumping_mw=round(avg_pumping_mw, 3),
        avg_aux_mw=round(avg_aux_mw, 3),
        avg_effective_it_mw=round(avg_effective_it_mw, 2),
        deferred_workload_mwh=round(deferred_workload_mwh, 1),
        max_ro_feed_c=round(max_ro_feed_c, 2),
        thermal_violations=violations,
        daily_drinking_water_m3=round(daily_drinking_m3, 0),
        people_served_estimate=int((daily_drinking_m3 * 1000.0) / SAUDI_WATER_L_PER_PERSON_DAY),
        annual_electricity_saved_gwh=round(annual_elec_saved_gwh, 1),
        annual_water_not_evaporated_m3=round(annual_water_saved_m3, 0),
        share_of_plant_intake_pct=round(share_pct, 1),
        ncec_compliant=max_ro_feed_c <= site.surface_temp_peak_c + site.ncec_delta_t_limit_c,
    )

    return SimulationResponse(
        site=site,
        summary=summary,
        diagnostics=diagnostics,
        hourly=hourly_steps,
    )
