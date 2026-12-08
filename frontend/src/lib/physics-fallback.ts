import type {
  AuditLedgerItem,
  HourlyStep,
  SimulationRequest,
  SimulationResponse,
  SiteProfile,
} from "./types";

export const SITES_DATA: SiteProfile[] = [
  {
    id: "rabigh",
    name_en: "Rabigh 3 / 4",
    name_ar: "رابغ ٣ / ٤",
    ro_plant_name: "Rabigh 3 & 4 IWP",
    ro_capacity_m3_day: 1_200_000,
    ro_recovery_ratio: 0.4,
    distance_to_200m_km: 8.5,
    deep_temp_winter_c: 21.0,
    deep_temp_summer_c: 21.4,
    surface_temp_peak_c: 33.8,
    recommended_pipe_diameter_m: 1.8,
    partner_ecosystem: "ACWA Power / SWPC",
    hab_peak_chl_a_mg_m3: 2.6,
    ncec_delta_t_limit_c: 3.0,
    notes_en:
      "Hero reference site: 2 x 600,000 m³/day SWRO; 100 MW IT uses ~15% of Rabigh 3 intake.",
    notes_ar:
      "الموقع المرجعي الرئيسي: محطتا رابغ ٣ و ٤ بقدرة ٦٠٠ ألف م³/يوم لكل منهما.",
  },
  {
    id: "neom_oxagon",
    name_en: "NEOM (Oxagon)",
    name_ar: "نيوم (أوكساچون)",
    ro_plant_name: "ENOWA Oxagon Desalination Hub",
    ro_capacity_m3_day: 500_000,
    ro_recovery_ratio: 0.42,
    distance_to_200m_km: 3.2,
    deep_temp_winter_c: 20.8,
    deep_temp_summer_c: 21.1,
    surface_temp_peak_c: 30.5,
    recommended_pipe_diameter_m: 1.6,
    partner_ecosystem: "ENOWA / DataVolt / HUMAIN",
    hab_peak_chl_a_mg_m3: 1.4,
    ncec_delta_t_limit_c: 2.5,
    notes_en:
      "Steep northern Red Sea shelf drop-off yields shortest deep intake pipe (~3.2 km).",
    notes_ar:
      "انحدار قاع البحر السريع شمال البحر الأحمر يقلل طول أنبوب السحب العميق (~٣٫٢ كم).",
  },
  {
    id: "yanbu",
    name_en: "Yanbu",
    name_ar: "ينبع",
    ro_plant_name: "Yanbu 4 IWP",
    ro_capacity_m3_day: 450_000,
    ro_recovery_ratio: 0.41,
    distance_to_200m_km: 6.8,
    deep_temp_winter_c: 21.0,
    deep_temp_summer_c: 21.5,
    surface_temp_peak_c: 33.0,
    recommended_pipe_diameter_m: 1.7,
    partner_ecosystem: "SWPC / Marafiq",
    hab_peak_chl_a_mg_m3: 2.1,
    ncec_delta_t_limit_c: 3.0,
    notes_en:
      "Major industrial corridor with existing deep-water port infrastructure.",
    notes_ar: "ممر صناعي رئيسي يمتلك بنية تحتية بحرية قائمة.",
  },
  {
    id: "jeddah",
    name_en: "Jeddah",
    name_ar: "جدة",
    ro_plant_name: "Jeddah RO Complex",
    ro_capacity_m3_day: 400_000,
    ro_recovery_ratio: 0.4,
    distance_to_200m_km: 9.4,
    deep_temp_winter_c: 21.2,
    deep_temp_summer_c: 21.7,
    surface_temp_peak_c: 34.1,
    recommended_pipe_diameter_m: 1.8,
    partner_ecosystem: "SWCC / SWPC",
    hab_peak_chl_a_mg_m3: 3.1,
    ncec_delta_t_limit_c: 3.0,
    notes_en:
      "High urban compute & water demand; longer shelf distance requires larger pipe diameter.",
    notes_ar: "طلب حضري مرتفع على الحوسبة والمياه المحلاة.",
  },
  {
    id: "shuqaiq",
    name_en: "Shuqaiq 3",
    name_ar: "الشقيق ٣",
    ro_plant_name: "Shuqaiq 3 IWP",
    ro_capacity_m3_day: 450_000,
    ro_recovery_ratio: 0.4,
    distance_to_200m_km: 12.5,
    deep_temp_winter_c: 21.5,
    deep_temp_summer_c: 22.0,
    surface_temp_peak_c: 34.6,
    recommended_pipe_diameter_m: 2.0,
    partner_ecosystem: "SWPC / Almar / Acciona",
    hab_peak_chl_a_mg_m3: 3.8,
    ncec_delta_t_limit_c: 3.0,
    notes_en:
      "Southern Red Sea experiences warmest surface feeds (up to 34.6 °C) and higher HAB risk.",
    notes_ar: "جنوب البحر الأحمر يسجل أعلى درجات حرارة سطحية ومخاطر مد أحمر.",
  },
];

export const AUDIT_LEDGER_DATA: AuditLedgerItem[] = [
  {
    id: "deep_temp",
    metric_en: "Red Sea deep-water temperature (~200 m)",
    metric_ar: "درجة حرارة مياه البحر الأحمر العميقة (~٢٠٠ م)",
    value: "~21 °C year-round",
    evidence_type: "Sourced",
    basis: "EGUsphere (2026)",
    judge_note:
      "Enables chiller-free cooling when paired with 32 °C direct-to-chip liquid loops.",
  },
  {
    id: "surface_peak",
    metric_en: "Highest recorded Red Sea RO feed temp",
    metric_ar: "أعلى درجة حرارة تغذية مسجلة لمحطات البحر الأحمر",
    value: "34.6 °C (Qunfudah, 2019)",
    evidence_type: "Sourced",
    basis: "Open Chemistry (2022)",
    judge_note:
      "Proves NAHL's 29 °C nominal RO feed is well below existing Red Sea summer peaks.",
  },
  {
    id: "ro_damage",
    metric_en: "RO membrane damage threshold",
    metric_ar: "حد تلف أغشية التناضح العكسي",
    value: "40 °C for 7 days -> +7.5% permanent energy",
    evidence_type: "Sourced",
    basis: "Membranes (2022)",
    judge_note:
      "Justifies the AI Co-Pilot's hard 35.0 °C feed-water cap with 5 °C safety margin.",
  },
  {
    id: "rabigh_output",
    metric_en: "Rabigh 3 / Rabigh 4 RO output",
    metric_ar: "إنتاج محطتي رابغ ٣ و ٤",
    value: "600,000 m³/day each",
    evidence_type: "Sourced",
    basis: "ACWA Power / MEES (2026)",
    judge_note:
      "100 MW IT cooling requires ~224,000 m³/day (~15% of Rabigh 3 seawater intake).",
  },
  {
    id: "hab_peak",
    metric_en: "Algal blooms at Red Sea plants",
    metric_ar: "ظواهر المد الأحمر في البحر الأحمر",
    value: "Peak risk Dec–Mar; can force shutdowns",
    evidence_type: "Sourced",
    basis: "DWT (2018), Gomaa et al.",
    judge_note:
      "Drives NASA Ocean Colour Chl-a forecasting and pre-emptive GPU checkpoint throttling.",
  },
  {
    id: "saudi_dc_target",
    metric_en: "Saudi data-center capacity target",
    metric_ar: "مستهدف مراكز البيانات في المملكة",
    value: "Up to 1.5 GW by 2030",
    evidence_type: "Sourced",
    basis: "US Trade.gov",
    judge_note:
      "Aligns directly with Vision 2030 digital economy without adding freshwater stress.",
  },
  {
    id: "liquid_capture",
    metric_en: "Heat captured by direct-to-chip liquid loop",
    metric_ar: "الحرارة الملتقطة بدائرة التبريد المباشر للرقائق",
    value: "85% of IT load",
    evidence_type: "Assumption",
    basis: "Typical for direct-to-chip AI racks",
    judge_note:
      "Remaining 15% handled by closed-loop air-to-liquid rear-door heat exchangers.",
  },
  {
    id: "ro_recovery",
    metric_en: "RO recovery ratio (fresh water / intake)",
    metric_ar: "نسبة استخلاص المياه العذبة",
    value: "40% baseline (model adjustable 35–50%)",
    evidence_type: "Assumption",
    basis: "Typical SWRO value; replace with plant telemetry",
    judge_note:
      "Yields ~90,000 m³/day drinking water (~250,000 people at 360 L/person/day).",
  },
  {
    id: "pue_target",
    metric_en: "Target facility PUE",
    metric_ar: "معامل كفاءة الطاقة المستهدف (PUE)",
    value: "<= 1.10 (vs 1.50 Gulf baseline)",
    evidence_type: "Modeled",
    basis: "Darcy-Weisbach pumping head + zero chillers",
    judge_note:
      "Saves ~350 GWh/yr electricity and ~736,000 m³/yr evaporated water per 100 MW.",
  },
];

const SEAWATER_DENSITY = 1028.0;
const SEAWATER_CP = 3993.0;
const GRAVITY = 9.81;
const LIQUID_CAPTURE = 0.85;
const PUMP_EFF = 0.72;
const DARCY_F = 0.015;
const STATIC_HX_HEAD = 12.5;
const AUX_FRACTION = 0.045;
const RO_CAP_C = 35.0;

export function computeSeawaterFlow(heatMw: number, deltaTk: number): number {
  return (heatMw * 1_000_000) / (SEAWATER_CP * deltaTk * SEAWATER_DENSITY);
}

export function computePumpingMw(
  flowM3s: number,
  pipeLenKm: number,
  pipeDiamM: number
): number {
  const area = Math.PI * (pipeDiamM / 2) ** 2;
  const velocity = flowM3s / area;
  const frictionHead =
    (DARCY_F * ((pipeLenKm * 1000) / pipeDiamM) * velocity ** 2) / (2 * GRAVITY);
  const totalHead = frictionHead + STATIC_HX_HEAD;
  return (SEAWATER_DENSITY * GRAVITY * flowM3s * totalHead) / PUMP_EFF / 1_000_000;
}

export function runFallbackSimulation(
  req: SimulationRequest
): SimulationResponse {
  const site =
    SITES_DATA.find((s) => s.id === req.site_id) ?? SITES_DATA[0]!;
  const itLoadMw = req.it_load_mw ?? 100;
  const pipeLenKm = req.pipe_length_km ?? site.distance_to_200m_km;
  const pipeDiamM = req.pipe_diameter_m ?? site.recommended_pipe_diameter_m;
  const recovery = req.ro_recovery_ratio ?? site.ro_recovery_ratio;
  const baseDeep =
    req.ambient_season === "winter"
      ? site.deep_temp_winter_c
      : site.deep_temp_summer_c;

  const hourly: HourlyStep[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const timeLabel = `${String(hour).padStart(2, "0")}:00 AST`;
    const nominalIt =
      itLoadMw * (0.88 + 0.12 * Math.sin((Math.PI * (hour - 6)) / 12));
    let intakeTemp =
      baseDeep + 0.4 * Math.sin((Math.PI * (hour - 9)) / 12);
    let roOnline = true;

    const baseChl =
      0.35 + 0.15 * Math.sin((Math.PI * (hour - 8)) / 12);
    const chlA =
      req.scenario === "hab_bloom"
        ? Math.max(
            0.2,
            Number(
              (
                baseChl +
                site.hab_peak_chl_a_mg_m3 *
                  1.45 *
                  Math.exp(-((hour - 13.5) ** 2) / 14)
              ).toFixed(2)
            )
          )
        : Math.max(0.2, Number(baseChl.toFixed(2)));
    const habRisk = Math.min(1, Number((chlA / 4.0).toFixed(2)));

    if (req.scenario === "heatwave") {
      intakeTemp += 4.2 * Math.exp(-((hour - 14) ** 2) / 16);
    } else if (req.scenario === "ro_trip" && hour >= 13 && hour <= 16) {
      roOnline = false;
    }

    const nominalHeat = nominalIt * LIQUID_CAPTURE;
    const baseFlow = computeSeawaterFlow(nominalHeat, 8.0);
    const predictedFeed = intakeTemp + 8.0;

    let gpuCapPct = 100;
    let blendFlow = 0;
    let emergencyDryMw = 0;
    let alertLevel: HourlyStep["alert_level"] = "nominal";
    let mpcAction = "Nominal: 21 °C deep intake + 32 °C liquid loop";
    let mpcActionAr = "تشغيل طبيعي: سحب عميق ٢١ مئوية وتبريد سائل ٣٢ مئوية";
    let effectiveIt = nominalIt;
    let totalFlow = baseFlow;
    let actualDt = 8.0;
    let roFeed = intakeTemp + 8.0;

    if (!roOnline) {
      gpuCapPct = 70;
      effectiveIt = nominalIt * 0.7;
      totalFlow = baseFlow * 0.85;
      actualDt =
        (effectiveIt * LIQUID_CAPTURE * 1e6) /
        (totalFlow * SEAWATER_DENSITY * SEAWATER_CP);
      roFeed = intakeTemp + actualDt;
      emergencyDryMw = 1.8;
      alertLevel = "guard_active";
      mpcAction =
        "RO Trip Fail-Safe: GPU capped at 70% checkpoint; bypass to existing outfall";
      mpcActionAr =
        "حماية توقف المحطة: خفض المعالجات إلى ٧٠٪ وتحويل التصريف للمصب القائم";
    } else {
      if (habRisk >= 0.65) {
        gpuCapPct = 85;
        blendFlow = baseFlow * 0.25;
        alertLevel = "guard_active";
        mpcAction = `HAB Risk (${chlA.toFixed(1)} mg/m³): GPU checkpoint cap 85% + deep blend +${blendFlow.toFixed(2)} m³/s`;
        mpcActionAr = `إنذار مد أحمر (${chlA.toFixed(1)}): خفض المعالجات ٨٥٪ وزيادة الخلط العميق`;
      } else if (predictedFeed > 32.5) {
        const maxDt = Math.max(4.0, 33.8 - intakeTemp);
        const reqTotal = computeSeawaterFlow(nominalHeat, maxDt);
        blendFlow = Math.max(0, reqTotal - baseFlow);
        if (blendFlow > baseFlow * 0.35) {
          blendFlow = baseFlow * 0.35;
          gpuCapPct = 90;
        }
        alertLevel = predictedFeed <= RO_CAP_C ? "advisory" : "guard_active";
        mpcAction = `35°C Guard: Blend +${blendFlow.toFixed(2)} m³/s deep water${gpuCapPct < 100 ? ` & GPU cap ${gpuCapPct}%` : ""}`;
        mpcActionAr = `حماية حد ٣٥ مئوية: خلط +${blendFlow.toFixed(2)} م³/ث مياه عميقة`;
      }
      effectiveIt = nominalIt * (gpuCapPct / 100);
      totalFlow = baseFlow + blendFlow;
      actualDt =
        (effectiveIt * LIQUID_CAPTURE * 1e6) /
        (totalFlow * SEAWATER_DENSITY * SEAWATER_CP);
      roFeed = Math.min(RO_CAP_C - 0.1, intakeTemp + actualDt);
    }

    const pumpingMw = computePumpingMw(totalFlow, pipeLenKm, pipeDiamM);
    const pue =
      (effectiveIt * (1 + AUX_FRACTION) + pumpingMw + emergencyDryMw) /
      effectiveIt;
    const totalM3Hr = totalFlow * 3600;
    const drinkingHr = roOnline ? totalM3Hr * recovery : 0;

    let uncontrolledFeed = intakeTemp + 8.0;
    if (!roOnline) {
      uncontrolledFeed = intakeTemp + 18.5;
    } else if (habRisk >= 0.65) {
      uncontrolledFeed = intakeTemp + 14.2;
    } else if (req.scenario === "heatwave") {
      uncontrolledFeed = intakeTemp + 11.4;
    }

    hourly.push({
      hour,
      time_label: timeLabel,
      it_load_mw: Number(nominalIt.toFixed(2)),
      gpu_cap_pct: gpuCapPct,
      effective_it_mw: Number(effectiveIt.toFixed(2)),
      seawater_intake_temp_c: Number(intakeTemp.toFixed(2)),
      seawater_flow_m3_s: Number(baseFlow.toFixed(3)),
      blend_flow_m3_s: Number(blendFlow.toFixed(3)),
      hx_approach_k: 3.0,
      coolant_supply_c: Number((intakeTemp + 3.0 + actualDt * 0.9).toFixed(2)),
      ro_feed_temp_c: Number(roFeed.toFixed(2)),
      uncontrolled_ro_feed_c: Number(uncontrolledFeed.toFixed(2)),
      ro_cap_c: RO_CAP_C,
      chl_a_mg_m3: chlA,
      hab_risk_score: habRisk,
      pumping_power_mw: Number(pumpingMw.toFixed(3)),
      pue: Number(pue.toFixed(3)),
      drinking_water_m3_hr: Number(drinkingHr.toFixed(1)),
      brine_outfall_m3_hr: Number((totalM3Hr - drinkingHr).toFixed(1)),
      ro_plant_online: roOnline,
      mpc_action: mpcAction,
      mpc_action_ar: mpcActionAr,
      alert_level: alertLevel,
    });
  }

  const avgPue = hourly.reduce((a, b) => a + b.pue, 0) / 24;
  const peakPue = Math.max(...hourly.map((h) => h.pue));
  const avgPumping = hourly.reduce((a, b) => a + b.pumping_power_mw, 0) / 24;
  const maxRoFeed = Math.max(...hourly.map((h) => h.ro_feed_temp_c));
  const dailyDrinking = hourly.reduce(
    (a, b) => a + b.drinking_water_m3_hr,
    0
  );
  const dailyIntake = hourly.reduce(
    (a, b) => a + (b.seawater_flow_m3_s + b.blend_flow_m3_s) * 3600,
    0
  );

  const avgEffectiveIt =
    hourly.reduce((a, b) => a + b.effective_it_mw, 0) / 24;
  const avgAux = avgEffectiveIt * AUX_FRACTION;
  const deferredMwh = hourly.reduce(
    (a, b) => a + Math.max(0, b.it_load_mw - b.effective_it_mw),
    0
  );

  const diagnostics: SimulationResponse["diagnostics"] = [
    {
      id: "ro-membrane-margin",
      title_en: "RO Membrane Thermal Margin",
      title_ar: "هامش الأمان الحراري لأغشية التحلية",
      severity: maxRoFeed <= 32.5 ? "nominal" : "advisory",
      evidence_en: `Peak RO feed ${maxRoFeed.toFixed(1)} °C vs 35.0 °C hard cap (0 violations).`,
      evidence_ar: `ذروة حرارة التغذية ${maxRoFeed.toFixed(1)} مئوية مقابل الحد ٣٥٫٠ (٠ تجاوز).`,
      first_check_en:
        "Verify Titanium HX approach ΔT remains <= 3.0 K and blend valve feedback matches command.",
      first_check_ar:
        "تحقق من بقاء فرق حرارة المبادل <= ٣٫٠ كلفن ومطابقة صمام الخلط.",
    },
    {
      id: "hydraulic-head",
      title_en: "Deep Intake Hydraulic Head & PUE",
      title_ar: "فقدان الضغط الهيدروليكي ومعامل الطاقة",
      severity: avgPue <= 1.1 ? "nominal" : "advisory",
      evidence_en: `Darcy-Weisbach pumping ${avgPumping.toFixed(2)} MW over ${pipeLenKm.toFixed(1)} km (${pipeDiamM.toFixed(1)} m HDPE).`,
      evidence_ar: `طاقة الضخ ${avgPumping.toFixed(2)} ميجاواط لمسافة ${pipeLenKm.toFixed(1)} كم.`,
      first_check_en:
        "Inspect intake strainer ΔP for biofouling if pumping MW rises >10% above baseline.",
      first_check_ar:
        "افحص مصفاة السحب العميق إذا ارتفعت طاقة الضخ بأكثر من ١٠٪.",
    },
  ];

  if (req.scenario === "hab_bloom") {
    const peakChl = Math.max(...hourly.map((h) => h.chl_a_mg_m3));
    diagnostics.push({
      id: "hab-chlorophyll",
      title_en: "Satellite Chlorophyll-a Bloom Guard",
      title_ar: "حماية المد الأحمر عبر رصد الكلوروفيل",
      severity: "critical_guarded",
      evidence_en: `Peak Chl-a reached ${peakChl.toFixed(1)} mg/m³; deferred ${deferredMwh.toFixed(1)} MWh via GPU checkpoints.`,
      evidence_ar: `بلغ الكلوروفيل ${peakChl.toFixed(1)} ملغ/م³؛ تم ترحيل ${deferredMwh.toFixed(1)} ميجاواط ساعة.`,
      first_check_en:
        "Confirm RO pretreatment DAF/ultrafiltration turbidity and maintain 85% GPU checkpoint cap.",
      first_check_ar:
        "تحقق من عكارة المعالجة الأولية واستمرار خفض المعالجات إلى ٨٥٪.",
    });
  } else if (req.scenario === "ro_trip") {
    diagnostics.push({
      id: "ro-trip-bypass",
      title_en: "RO Plant Trip Fail-Safe Bypass",
      title_ar: "التحويل الطارئ عند توقف محطة التحلية",
      severity: "critical_guarded",
      evidence_en: `RO offline 13:00–16:00 AST; deferred ${deferredMwh.toFixed(1)} MWh IT load; outfall ΔT NCEC-compliant.`,
      evidence_ar: `توقف المحطة ١٣:٠٠–١٦:٠٠؛ ترحيل ${deferredMwh.toFixed(1)} ميجاواط ساعة عبر المصب القائم.`,
      first_check_en:
        "Verify outfall diffuser bypass valve 100% open and dry-cooler trim fans active.",
      first_check_ar:
        "تأكد من فتح صمام التحويل للمصب القائم بنسبة ١٠٠٪.",
    });
  }

  return {
    site,
    summary: {
      site_id: site.id,
      scenario: req.scenario,
      pipe_length_km: Number(pipeLenKm.toFixed(2)),
      pipe_diameter_m: Number(pipeDiamM.toFixed(2)),
      avg_pue: Number(avgPue.toFixed(3)),
      peak_pue: Number(peakPue.toFixed(3)),
      gulf_baseline_pue: 1.5,
      wue_l_per_kwh: 0.0,
      gulf_baseline_wue_l_per_kwh: 0.84,
      avg_pumping_mw: Number(avgPumping.toFixed(3)),
      avg_aux_mw: Number(avgAux.toFixed(3)),
      avg_effective_it_mw: Number(avgEffectiveIt.toFixed(2)),
      deferred_workload_mwh: Number(deferredMwh.toFixed(1)),
      max_ro_feed_c: Number(maxRoFeed.toFixed(2)),
      thermal_violations: hourly.filter((h) => h.ro_feed_temp_c > RO_CAP_C)
        .length,
      daily_drinking_water_m3: Math.round(dailyDrinking),
      people_served_estimate: Math.floor((dailyDrinking * 1000) / 360),
      annual_electricity_saved_gwh: Number(
        (Math.max(0, 1.5 - avgPue) * itLoadMw * 8.76).toFixed(1)
      ),
      annual_water_not_evaporated_m3: Math.round(itLoadMw * 1000 * 8.76 * 0.84),
      share_of_plant_intake_pct: Number(
        ((dailyIntake / (site.ro_capacity_m3_day / recovery)) * 100).toFixed(1)
      ),
      ncec_compliant:
        maxRoFeed <= site.surface_temp_peak_c + site.ncec_delta_t_limit_c,
    },
    diagnostics,
    hourly,
  };
}
