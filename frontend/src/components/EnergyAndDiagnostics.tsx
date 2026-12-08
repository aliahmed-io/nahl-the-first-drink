"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import type {
  DiagnosticFinding,
  HourlyStep,
  Locale,
  SimulationSummary,
} from "@/lib/types";

interface EnergyAndDiagnosticsProps {
  summary: SimulationSummary;
  diagnostics: DiagnosticFinding[];
  hourly: HourlyStep[];
  currentStep: HourlyStep;
  locale: Locale;
}

export function EnergyAndDiagnostics({
  summary,
  diagnostics,
  hourly,
  currentStep,
  locale,
}: EnergyAndDiagnosticsProps) {
  const [hoveredPod, setHoveredPod] = useState<number | null>(null);

  function exportCsv() {
    const header = [
      "hour",
      "time_label",
      "it_load_mw",
      "gpu_cap_pct",
      "effective_it_mw",
      "seawater_intake_temp_c",
      "seawater_flow_m3_s",
      "blend_flow_m3_s",
      "ro_feed_temp_c",
      "uncontrolled_ro_feed_c",
      "chl_a_mg_m3",
      "pumping_power_mw",
      "pue",
      "drinking_water_m3_hr",
      "ro_plant_online",
    ].join(",");

    const rows = hourly.map((h) =>
      [
        h.hour,
        h.time_label,
        h.it_load_mw,
        h.gpu_cap_pct,
        h.effective_it_mw,
        h.seawater_intake_temp_c,
        h.seawater_flow_m3_s,
        h.blend_flow_m3_s,
        h.ro_feed_temp_c,
        h.uncontrolled_ro_feed_c,
        h.chl_a_mg_m3,
        h.pumping_power_mw,
        h.pue,
        h.drinking_water_m3_hr,
        h.ro_plant_online,
      ].join(",")
    );

    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nahl-${summary.site_id}-${summary.scenario}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalNahlMw =
    summary.avg_effective_it_mw + summary.avg_pumping_mw + summary.avg_aux_mw;
  const gulfTotalMw = summary.avg_effective_it_mw * summary.gulf_baseline_pue;

  const itPct = (summary.avg_effective_it_mw / gulfTotalMw) * 100;
  const pumpPct = (summary.avg_pumping_mw / gulfTotalMw) * 100;
  const auxPct = (summary.avg_aux_mw / gulfTotalMw) * 100;
  const savedPct = Math.max(0, 100 - itPct - pumpPct - auxPct);

  const activePods = Math.round((currentStep.gpu_cap_pct / 100) * 12);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Power & Water Breakdown + Smooth AI Hall Pods */}
      <section className="smooth-card p-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            {locale === "ar"
              ? "مقارنة الطاقة والمياه"
              : "Power & Water Comparison"}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            {locale === "ar"
              ? `${totalNahlMw.toFixed(1)} ميجاواط في نَهَل مقابل ${gulfTotalMw.toFixed(1)} ميجاواط تقليدياً`
              : `NAHL ${totalNahlMw.toFixed(1)} MW vs. ${gulfTotalMw.toFixed(1)} MW Gulf chiller baseline`}
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between mb-1.5 tabular-nums">
              <span className="font-semibold text-[var(--ocean-deep)]">
                NAHL · PUE {summary.avg_pue.toFixed(3)} · 0.00 L/kWh
              </span>
              <span className="font-medium">{totalNahlMw.toFixed(1)} MW</span>
            </div>
            <div className="h-3.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden flex">
              <div
                style={{ width: `${itPct}%`, backgroundColor: "var(--ocean-deep)" }}
                title="AI Compute IT Load"
              />
              <div
                style={{ width: `${pumpPct}%`, backgroundColor: "var(--bloom-risk)" }}
                title="Deep Intake Pumping"
              />
              <div
                style={{ width: `${auxPct}%`, backgroundColor: "var(--ink-secondary)" }}
                title="Aux / PDU"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1.5 text-[var(--ink-secondary)] tabular-nums">
              <span>Gulf Chiller · PUE 1.500 · 0.84 L/kWh</span>
              <span>{gulfTotalMw.toFixed(1)} MW</span>
            </div>
            <div className="h-3 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden flex">
              <div
                style={{
                  width: `${itPct}%`,
                  backgroundColor: "var(--ink-secondary)",
                  opacity: 0.4,
                }}
              />
              <div
                style={{
                  width: `${100 - itPct}%`,
                  backgroundColor: "var(--thermal-rise)",
                  opacity: 0.75,
                }}
              />
            </div>
          </div>

          <div className="text-xs font-medium text-[var(--safe-green)]">
            {savedPct.toFixed(0)}% less total facility power · zero water evaporated
          </div>
        </div>

        {/* 12-Pod AI Hall with Hover Details */}
        <div className="pt-4 border-t border-[var(--hairline)] relative">
          <div className="flex items-center justify-between text-xs mb-3">
            <span className="font-semibold text-[var(--ink-primary)]">
              {locale === "ar" ? "وحدات الذكاء الاصطناعي" : "AI Compute Pods"}
            </span>
            <span className="text-[var(--ocean-deep)] font-medium tabular-nums">
              {activePods} / 12 active
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 12 }, (_, idx) => {
              const isThrottled = idx >= activePods;
              const isHovered = hoveredPod === idx;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredPod(idx)}
                  onMouseLeave={() => setHoveredPod(null)}
                  className="relative rounded-xl py-2.5 text-center text-xs font-semibold transition-all cursor-default tabular-nums"
                  style={{
                    backgroundColor: isThrottled
                      ? "var(--thermal-tint)"
                      : "var(--ocean-tint)",
                    color: isThrottled
                      ? "var(--thermal-rise)"
                      : "var(--ocean-deep)",
                  }}
                >
                  {idx + 1}
                  {isHovered && (
                    <div className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-40 w-36 rounded-xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-2.5 shadow-lg text-left text-[11px] font-normal text-[var(--ink-primary)]">
                      <div className="font-semibold">Pod {idx + 1}</div>
                      <div className="text-[var(--ink-secondary)] mt-0.5">
                        {isThrottled
                          ? "Checkpoint throttled"
                          : `Loop ${currentStep.coolant_supply_c.toFixed(1)} °C`}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Traceable Diagnostics */}
      <section className="lg:col-span-2 smooth-card p-6 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--hairline)]">
            <div>
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                {locale === "ar"
                  ? "تشخيص النظام والأدلة الهندسية"
                  : "System Diagnostics & Operator Checks"}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                {locale === "ar"
                  ? "تحقق تلقائي من الهوامش الحرارية والهيدروليكية"
                  : "Traceable evidence and recommended first checks for every scenario"}
              </p>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--ocean-tint)] hover:text-[var(--ocean-deep)] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "تصدير CSV" : "Export 24h CSV"}</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {diagnostics.map((d) => {
              const badgeColor =
                d.severity === "critical_guarded"
                  ? "var(--thermal-rise)"
                  : d.severity === "advisory"
                    ? "var(--bloom-risk)"
                    : "var(--safe-green)";
              const badgeBg =
                d.severity === "critical_guarded"
                  ? "var(--thermal-tint)"
                  : d.severity === "advisory"
                    ? "var(--bloom-tint)"
                    : "var(--safe-tint)";

              return (
                <article
                  key={d.id}
                  className="rounded-xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {locale === "ar" ? d.title_ar : d.title_en}
                    </h4>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize"
                      style={{ color: badgeColor, backgroundColor: badgeBg }}
                    >
                      {d.severity.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-primary)] leading-relaxed">
                    {locale === "ar" ? d.evidence_ar : d.evidence_en}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)] pt-2 border-t border-[var(--hairline)]">
                    <strong className="font-medium text-[var(--ink-primary)]">
                      {locale === "ar" ? "الفحص الأول: " : "First check: "}
                    </strong>
                    {locale === "ar" ? d.first_check_ar : d.first_check_en}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
