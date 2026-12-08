export type ScenarioType = "normal" | "heatwave" | "hab_bloom" | "ro_trip";
export type EvidenceType = "Sourced" | "Assumption" | "Modeled";
export type AlertLevel = "nominal" | "advisory" | "guard_active";
export type Locale = "en" | "ar";

export interface SiteProfile {
  id: string;
  name_en: string;
  name_ar: string;
  ro_plant_name: string;
  ro_capacity_m3_day: number;
  ro_recovery_ratio: number;
  distance_to_200m_km: number;
  deep_temp_winter_c: number;
  deep_temp_summer_c: number;
  surface_temp_peak_c: number;
  recommended_pipe_diameter_m: number;
  partner_ecosystem: string;
  hab_peak_chl_a_mg_m3: number;
  ncec_delta_t_limit_c: number;
  notes_en: string;
  notes_ar: string;
}

export interface SimulationRequest {
  site_id: string;
  scenario: ScenarioType;
  it_load_mw?: number;
  pipe_length_km?: number;
  pipe_diameter_m?: number;
  ro_recovery_ratio?: number;
  ambient_season?: "summer" | "winter";
}

export interface HourlyStep {
  hour: number;
  time_label: string;
  it_load_mw: number;
  gpu_cap_pct: number;
  effective_it_mw: number;
  seawater_intake_temp_c: number;
  seawater_flow_m3_s: number;
  blend_flow_m3_s: number;
  hx_approach_k: number;
  coolant_supply_c: number;
  ro_feed_temp_c: number;
  uncontrolled_ro_feed_c: number;
  ro_cap_c: number;
  chl_a_mg_m3: number;
  hab_risk_score: number;
  pumping_power_mw: number;
  pue: number;
  drinking_water_m3_hr: number;
  brine_outfall_m3_hr: number;
  ro_plant_online: boolean;
  mpc_action: string;
  mpc_action_ar: string;
  alert_level: AlertLevel;
}

export interface DiagnosticFinding {
  id: string;
  title_en: string;
  title_ar: string;
  severity: "nominal" | "advisory" | "critical_guarded";
  evidence_en: string;
  evidence_ar: string;
  first_check_en: string;
  first_check_ar: string;
}

export interface SimulationSummary {
  site_id: string;
  scenario: ScenarioType;
  pipe_length_km: number;
  pipe_diameter_m: number;
  avg_pue: number;
  peak_pue: number;
  gulf_baseline_pue: number;
  wue_l_per_kwh: number;
  gulf_baseline_wue_l_per_kwh: number;
  avg_pumping_mw: number;
  avg_aux_mw: number;
  avg_effective_it_mw: number;
  deferred_workload_mwh: number;
  max_ro_feed_c: number;
  thermal_violations: number;
  daily_drinking_water_m3: number;
  people_served_estimate: number;
  annual_electricity_saved_gwh: number;
  annual_water_not_evaporated_m3: number;
  share_of_plant_intake_pct: number;
  ncec_compliant: boolean;
}

export interface SimulationResponse {
  site: SiteProfile;
  summary: SimulationSummary;
  diagnostics: DiagnosticFinding[];
  hourly: HourlyStep[];
}

export interface AuditLedgerItem {
  id: string;
  metric_en: string;
  metric_ar: string;
  value: string;
  evidence_type: EvidenceType;
  basis: string;
  judge_note: string;
}
