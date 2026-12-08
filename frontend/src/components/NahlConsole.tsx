"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, Moon, Sun } from "lucide-react";
import { DICTIONARY } from "@/lib/i18n";
import type {
  AuditLedgerItem,
  Locale,
  ScenarioType,
  SimulationResponse,
  SiteProfile,
} from "@/lib/types";
import { CrossSectionStage } from "./CrossSectionStage";
import { EnergyAndDiagnostics } from "./EnergyAndDiagnostics";
import { HabIntelView, JudgeAuditView } from "./HabAndAuditViews";
import { JudgeTourBanner, type TourStepId } from "./JudgeTourBanner";
import { KsaSatelliteMap } from "./KsaSatelliteMap";
import { SitesExplorer } from "./SitesExplorer";
import { TelemetryTimeline } from "./TelemetryTimeline";
import { Vision2030AndRoi } from "./Vision2030AndRoi";

export type ActiveTab = "twin" | "map" | "sites" | "hab" | "vision" | "audit";

interface NahlConsoleProps {
  initialSimulation: SimulationResponse;
  sites: SiteProfile[];
  auditLedger: AuditLedgerItem[];
  initialTab?: ActiveTab;
}

export function NahlConsole({
  initialSimulation,
  sites,
  auditLedger,
  initialTab = "twin",
}: NahlConsoleProps) {
  const [sim, setSim] = useState<SimulationResponse>(initialSimulation);
  const [siteId, setSiteId] = useState<string>(initialSimulation.site.id);
  const [scenario, setScenario] = useState<ScenarioType>("normal");
  const [season, setSeason] = useState<"summer" | "winter">("summer");
  const [pipeLenKm, setPipeLenKm] = useState<number>(
    initialSimulation.summary.pipe_length_km
  );
  const [pipeDiamM, setPipeDiamM] = useState<number>(
    initialSimulation.summary.pipe_diameter_m
  );
  const [selectedHour, setSelectedHour] = useState<number>(14);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [tourStep, setTourStep] = useState<TourStepId | null>(0);
  const [hoveredKpi, setHoveredKpi] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>("en");
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const t = DICTIONARY[locale];

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme === "night" ? "night" : "day"
    );
  }, [theme]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setSelectedHour((prev) => (prev + 1) % 24);
    }, 650);
    return () => clearInterval(id);
  }, [isPlaying]);

  async function runSim(params: {
    nextSiteId?: string;
    nextScenario?: ScenarioType;
    nextSeason?: "summer" | "winter";
    nextPipeLen?: number;
    nextPipeDiam?: number;
  }) {
    const targetSite = params.nextSiteId ?? siteId;
    const targetScenario = params.nextScenario ?? scenario;
    const targetSeason = params.nextSeason ?? season;
    const targetLen = params.nextPipeLen ?? pipeLenKm;
    const targetDiam = params.nextPipeDiam ?? pipeDiamM;

    setIsLoading(true);
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_id: targetSite,
          scenario: targetScenario,
          ambient_season: targetSeason,
          pipe_length_km: targetLen,
          pipe_diameter_m: targetDiam,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as SimulationResponse;
        setSim(data);
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectSite(nextId: string) {
    const found = sites.find((s) => s.id === nextId);
    const nextLen = found ? found.distance_to_200m_km : pipeLenKm;
    const nextDiam = found ? found.recommended_pipe_diameter_m : pipeDiamM;
    setSiteId(nextId);
    setPipeLenKm(nextLen);
    setPipeDiamM(nextDiam);
    void runSim({
      nextSiteId: nextId,
      nextPipeLen: nextLen,
      nextPipeDiam: nextDiam,
    });
  }

  const currentStep = sim.hourly[selectedHour] ?? sim.hourly[0]!;

  const kpiCards = [
    {
      id: "pue",
      label: t.kpis.pue,
      value: sim.summary.avg_pue.toFixed(3),
      pill: "Nominal",
      pillBg: "var(--ocean-tint)",
      pillColor: "var(--ocean-deep)",
      valueColor: "var(--ink-primary)",
      hoverTitle: locale === "ar" ? "مقارنة معامل كفاءة الطاقة" : "PUE vs. Gulf Chiller Baseline",
      hoverText: `${t.kpis.pueBaseline}. Avg pumping: ${sim.summary.avg_pumping_mw.toFixed(2)} MW over ${sim.summary.pipe_length_km} km HDPE pipe.`,
    },
    {
      id: "ro",
      label: t.kpis.roFeed,
      value: `${sim.summary.max_ro_feed_c.toFixed(1)} °C`,
      pill: "35 °C Cap",
      pillBg:
        sim.summary.max_ro_feed_c <= 31.0
          ? "var(--safe-tint)"
          : "var(--thermal-tint)",
      pillColor:
        sim.summary.max_ro_feed_c <= 31.0
          ? "var(--safe-green)"
          : "var(--thermal-rise)",
      valueColor:
        sim.summary.max_ro_feed_c <= 31.0
          ? "var(--safe-green)"
          : sim.summary.max_ro_feed_c <= 33.5
            ? "var(--bloom-risk)"
            : "var(--thermal-rise)",
      hoverTitle: locale === "ar" ? "حماية أغشية التحلية" : "RO Membrane Protection",
      hoverText: `${t.kpis.roCap} · ${sim.summary.thermal_violations} ${t.kpis.violations}. Membranes degrade permanently after 7 days at 40 °C (Membranes 2022).`,
    },
    {
      id: "water",
      label: t.kpis.drinkingWater,
      value: `${sim.summary.daily_drinking_water_m3.toLocaleString()} m³/d`,
      pill: `RO ${(sim.site.ro_recovery_ratio * 100).toFixed(0)}%`,
      pillBg: "var(--ocean-tint)",
      pillColor: "var(--ocean-deep)",
      valueColor: "var(--ocean-deep)",
      hoverTitle: locale === "ar" ? "المستفيدون من مياه الشرب" : "Potable Water Yield",
      hoverText: `Supplies ~${sim.summary.people_served_estimate.toLocaleString()} ${t.kpis.peopleServed} at 360 L/person/day using ~${sim.summary.share_of_plant_intake_pct}% of plant intake.`,
    },
    {
      id: "impact",
      label: t.kpis.elecSaved,
      value: `${sim.summary.annual_electricity_saved_gwh.toFixed(0)} GWh/yr`,
      pill: "Zero Evap",
      pillBg: "var(--safe-tint)",
      pillColor: "var(--safe-green)",
      valueColor: "var(--ink-primary)",
      hoverTitle: locale === "ar" ? "توفير الكهرباء والمياه" : "Annual Resource Savings",
      hoverText: `Avoids evaporating ${sim.summary.annual_water_not_evaporated_m3.toLocaleString()} m³/yr of fresh water (0.84 L/kWh industry baseline).`,
    },
  ];

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
    >
      {/* Smooth Floating Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 hover:opacity-90">
              <span className="rounded-xl bg-[var(--ocean-deep)] px-2.5 py-1 text-sm font-semibold text-white">
                {locale === "en" ? "نَهَل" : "NAHL"}
              </span>
              <span className="text-base font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap">
                {locale === "ar"
                  ? "نَهَل: الشربة الأولى"
                  : "NAHL: The First Drink"}
              </span>
            </Link>

            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-1"
            >
              {(
                [
                  ["twin", t.nav.twin],
                  ["map", t.nav.map],
                  ["sites", t.nav.sites],
                  ["hab", t.nav.hab],
                  ["vision", t.nav.vision],
                  ["audit", t.nav.audit],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    activeTab === key
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {label}
                </button>
              ))}
              <Link
                href="/report"
                className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-[var(--ocean-deep)] hover:bg-[var(--ocean-tint)] transition-colors"
              >
                {locale === "ar" ? "التقرير الكامل" : "Report Docs"}
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={t.controls.siteLabel}
              value={siteId}
              onChange={(e) => handleSelectSite(e.target.value)}
              className="rounded-full border border-[var(--hairline)] bg-[var(--bg-subtle)] px-3.5 h-9 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {locale === "ar" ? s.name_ar : s.name_en} (100 MW)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setTheme((prev) => (prev === "day" ? "night" : "day"))
              }
              aria-label={
                theme === "day" ? t.controls.nightMode : t.controls.dayMode
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              {theme === "day" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setLocale((prev) => (prev === "en" ? "ar" : "en"))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--bg-surface)] px-3.5 h-9 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.controls.langToggle}</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex md:hidden border-t border-[var(--hairline)] px-4 py-2 gap-1.5 overflow-x-auto">
          {(
            [
              ["twin", t.nav.twin],
              ["map", t.nav.map],
              ["sites", t.nav.sites],
              ["hab", t.nav.hab],
              ["vision", t.nav.vision],
              ["audit", t.nav.audit],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                activeTab === key
                  ? "bg-[var(--ocean-deep)] text-white"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 md:px-6 py-6 space-y-6">
        <JudgeTourBanner
          activeStep={tourStep}
          locale={locale}
          onSelectStep={(step) => {
            setTourStep(step);
            setIsPlaying(false);
            if (step === 0) {
              setActiveTab("twin");
              setScenario("normal");
              setSelectedHour(14);
              void runSim({ nextScenario: "normal" });
            } else if (step === 1) {
              setActiveTab("twin");
              setScenario("heatwave");
              setSelectedHour(14);
              void runSim({ nextScenario: "heatwave" });
            } else if (step === 2) {
              setActiveTab("twin");
              setScenario("ro_trip");
              setSelectedHour(14);
              void runSim({ nextScenario: "ro_trip" });
            } else {
              setActiveTab("vision");
            }
          }}
        />

        {activeTab === "twin" && (
          <>
            {/* 5-Second Story Hero */}
            <section className="smooth-card p-6 md:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div className="max-w-2xl space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-[var(--ocean-tint)] px-3 py-1 text-xs font-medium text-[var(--ocean-deep)]">
                  <span>
                    {locale === "ar"
                      ? "متحكم تنبؤي SciPy (٦ ساعات) • رؤية السعودية ٢٠٣٠"
                      : "SciPy 6h Receding-Horizon MPC · Saudi Vision 2030"}
                  </span>
                </div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[var(--ink-primary)] leading-snug">
                  {locale === "ar"
                    ? "تيار واحد من مياه البحر الأحمر العميقة (٢١ مئوية) يبرد ١٠٠ ميجاواط من شرائح الذكاء الاصطناعي — ثم يصبح مياه شرب لـ ٢٥٠ ألف إنسان."
                    : "One stream of 21 °C Red Sea deep water cools 100 MW of AI chips — then becomes drinking water for 250,000 people."}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setScenario("heatwave");
                    setSelectedHour(14);
                    setTourStep(1);
                    void runSim({ nextScenario: "heatwave" });
                  }}
                  className="rounded-full bg-[var(--ocean-deep)] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer shadow-sm"
                >
                  {locale === "ar"
                    ? "اختبار موجة حر مباشرة"
                    : "Run Heatwave Stress Test"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("vision")}
                  className="rounded-full border border-[var(--hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--ocean-tint)] transition-colors cursor-pointer"
                >
                  {locale === "ar" ? "أثر رؤية ٢٠٣٠" : "Explore Vision 2030 Scale"}
                </button>
              </div>
            </section>

            {/* Compact Scenario & Season Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  ["normal", "heatwave", "hab_bloom", "ro_trip"] as const
                ).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => {
                      setScenario(sc);
                      void runSim({ nextScenario: sc });
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      scenario === sc
                        ? "bg-[var(--ocean-deep)] text-white shadow-sm"
                        : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--hairline)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {t.scenarios[sc].label}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] p-0.5">
                {(["summer", "winter"] as const).map((sn) => (
                  <button
                    key={sn}
                    type="button"
                    onClick={() => {
                      setSeason(sn);
                      void runSim({ nextSeason: sn });
                    }}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      season === sn
                        ? "bg-[var(--ocean-deep)] text-white"
                        : "text-[var(--ink-secondary)]"
                    }`}
                  >
                    {sn === "summer" ? t.controls.summer : t.controls.winter}
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Airy KPI Strip with Hover-Reveal Popovers */}
            <section
              aria-label="Key Performance Metrics"
              className="grid grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {kpiCards.map((card) => (
                <div
                  key={card.id}
                  onMouseEnter={() => setHoveredKpi(card.id)}
                  onMouseLeave={() => setHoveredKpi(null)}
                  onFocus={() => setHoveredKpi(card.id)}
                  onBlur={() => setHoveredKpi(null)}
                  tabIndex={0}
                  className="relative smooth-card smooth-card-interactive p-5 cursor-default focus-visible:outline-2 focus-visible:outline-[var(--ocean-deep)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      {card.label}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: card.pillBg,
                        color: card.pillColor,
                      }}
                    >
                      {card.pill}
                    </span>
                  </div>
                  <div
                    className="mt-3 text-3xl font-semibold tracking-tight tabular-nums"
                    style={{ color: card.valueColor }}
                  >
                    {card.value}
                  </div>

                  {/* Smooth Hover Popover */}
                  {hoveredKpi === card.id && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-3.5 shadow-xl text-xs"
                    >
                      <div className="font-semibold text-[var(--ink-primary)]">
                        {card.hoverTitle}
                      </div>
                      <p className="mt-1 text-[var(--ink-secondary)] leading-relaxed">
                        {card.hoverText}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </section>

            {/* Smooth 5-Stage Thermal Flow */}
            <CrossSectionStage
              step={currentStep}
              site={sim.site}
              locale={locale}
            />

            {/* Accurate Timeline + AI Co-Pilot Log */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <TelemetryTimeline
                  hourly={sim.hourly}
                  selectedHour={selectedHour}
                  onSelectHour={(hr) => {
                    setIsPlaying(false);
                    setSelectedHour(hr);
                  }}
                  isPlaying={isPlaying}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  locale={locale}
                />
              </div>

              <aside className="smooth-card p-6 flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
                  <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                    {locale === "ar"
                      ? "قرارات الذكاء الاصطناعي"
                      : "AI Co-Pilot Log"}
                  </h3>
                  {isLoading && (
                    <span className="text-xs text-[var(--ocean-deep)]">
                      Updating...
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-2.5 overflow-y-auto max-h-[250px] pr-1">
                  {sim.hourly
                    .filter(
                      (h) =>
                        h.hour >= Math.max(0, selectedHour - 3) &&
                        h.hour <= selectedHour + 2
                    )
                    .map((h) => (
                      <button
                        key={h.hour}
                        type="button"
                        onClick={() => setSelectedHour(h.hour)}
                        className={`w-full text-left rtl:text-right rounded-xl p-3 text-xs border transition-all cursor-pointer ${
                          h.hour === selectedHour
                            ? "border-[var(--ocean-deep)] bg-[var(--ocean-tint)]"
                            : "border-[var(--hairline)] bg-[var(--bg-canvas)] hover:border-[var(--ocean-deep)]"
                        }`}
                      >
                        <div className="flex items-center justify-between tabular-nums">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {h.time_label}
                          </span>
                          <span
                            className="font-medium"
                            style={{
                              color:
                                h.alert_level === "guard_active"
                                  ? "var(--thermal-rise)"
                                  : h.alert_level === "advisory"
                                    ? "var(--bloom-risk)"
                                    : "var(--safe-green)",
                            }}
                          >
                            RO {h.ro_feed_temp_c.toFixed(1)} °C
                          </span>
                        </div>
                        <div className="mt-1 text-[var(--ink-secondary)] leading-relaxed">
                          {locale === "ar" ? h.mpc_action_ar : h.mpc_action}
                        </div>
                      </button>
                    ))}
                </div>
              </aside>
            </div>

            <EnergyAndDiagnostics
              summary={sim.summary}
              diagnostics={sim.diagnostics}
              hourly={sim.hourly}
              currentStep={currentStep}
              locale={locale}
            />
          </>
        )}

        {activeTab === "map" && (
          <KsaSatelliteMap
            sites={sites}
            selectedSiteId={siteId}
            onSelectSite={handleSelectSite}
            onOpenInTwin={(id) => {
              handleSelectSite(id);
              setActiveTab("twin");
            }}
            locale={locale}
          />
        )}

        {activeTab === "sites" && (
          <SitesExplorer
            sites={sites}
            selectedSiteId={siteId}
            onSelectSite={handleSelectSite}
            pipeLengthKm={pipeLenKm}
            pipeDiameterM={pipeDiamM}
            onChangePipe={(len, diam) => {
              setPipeLenKm(len);
              setPipeDiamM(diam);
              void runSim({ nextPipeLen: len, nextPipeDiam: diam });
            }}
            summary={sim.summary}
            locale={locale}
          />
        )}

        {activeTab === "hab" && (
          <HabIntelView site={sim.site} locale={locale} />
        )}

        {activeTab === "vision" && (
          <Vision2030AndRoi summary={sim.summary} locale={locale} />
        )}

        {activeTab === "audit" && (
          <JudgeAuditView ledger={auditLedger} locale={locale} />
        )}
      </main>
    </div>
  );
}
