"use client";

import React, { useState } from "react";
import { Cpu, Droplets, Gauge, Layers, Waves } from "lucide-react";
import type { HourlyStep, Locale, SiteProfile } from "@/lib/types";
import { DICTIONARY } from "@/lib/i18n";

interface CrossSectionStageProps {
  step: HourlyStep;
  site: SiteProfile;
  locale: Locale;
}

type StageId = "intake" | "exchanger" | "datacenter" | "roPlant" | "city";

export function CrossSectionStage({
  step,
  site,
  locale,
}: CrossSectionStageProps) {
  const [hoveredStage, setHoveredStage] = useState<StageId | null>(null);
  const t = DICTIONARY[locale];
  const isGuardActive = step.alert_level === "guard_active";
  const isAdvisory = step.alert_level === "advisory";

  const roColor = isGuardActive
    ? "var(--thermal-rise)"
    : isAdvisory
      ? "var(--bloom-risk)"
      : "var(--safe-green)";

  const totalFlow = step.seawater_flow_m3_s + step.blend_flow_m3_s;
  const marginC = Math.max(0, 35.0 - step.ro_feed_temp_c);
  const feedPct = Math.min(100, Math.max(10, (step.ro_feed_temp_c / 35.0) * 100));

  const stages: Array<{
    id: StageId;
    title: string;
    metric: string;
    sublabel: string;
    accent: string;
    tint: string;
    icon: React.ReactNode;
    hoverDetails: Array<{ label: string; value: string }>;
  }> = [
    {
      id: "intake",
      title: locale === "ar" ? "السحب العميق" : "Deep Intake",
      metric: `${step.seawater_intake_temp_c.toFixed(1)} °C`,
      sublabel: locale === "ar" ? "عمق ٢٠٠ متر" : "-200 m Red Sea",
      accent: "var(--ocean-deep)",
      tint: "var(--ocean-tint)",
      icon: <Waves className="w-4 h-4" />,
      hoverDetails: [
        { label: locale === "ar" ? "التدفق" : "Flow rate", value: `${totalFlow.toFixed(2)} m³/s` },
        { label: locale === "ar" ? "طول الأنبوب" : "HDPE pipe", value: `${site.distance_to_200m_km} km` },
        { label: locale === "ar" ? "الكلوروفيل" : "Satellite Chl-a", value: `${step.chl_a_mg_m3.toFixed(2)} mg/m³` },
      ],
    },
    {
      id: "exchanger",
      title: locale === "ar" ? "مبادل التيتانيوم" : "Titanium HX",
      metric: `${step.hx_approach_k.toFixed(1)} K`,
      sublabel: locale === "ar" ? "دائرة معزولة" : "Isolated loop",
      accent: "var(--ocean-deep)",
      tint: "var(--bg-subtle)",
      icon: <Layers className="w-4 h-4" />,
      hoverDetails: [
        { label: locale === "ar" ? "المادة" : "Plates", value: "Grade-2 Titanium" },
        { label: locale === "ar" ? "العزل" : "Server safety", value: locale === "ar" ? "صفر مياه بحر" : "Zero seawater in racks" },
        { label: locale === "ar" ? "الحرارة المنقولة" : "Heat rejected", value: `${(step.effective_it_mw * 0.85).toFixed(1)} MWth` },
      ],
    },
    {
      id: "datacenter",
      title: locale === "ar" ? "قاعة الذكاء" : "100 MW AI Hall",
      metric: `${step.coolant_supply_c.toFixed(1)} °C`,
      sublabel: `${step.effective_it_mw.toFixed(0)} MW · ${step.gpu_cap_pct.toFixed(0)}% GPU`,
      accent: "var(--thermal-rise)",
      tint: "var(--thermal-tint)",
      icon: <Cpu className="w-4 h-4" />,
      hoverDetails: [
        { label: "Instant PUE", value: step.pue.toFixed(3) },
        { label: locale === "ar" ? "نوع التبريد" : "Cooling", value: locale === "ar" ? "مباشر للرقائق" : "Direct-to-chip (32 °C)" },
        { label: locale === "ar" ? "المبردات" : "Chillers", value: locale === "ar" ? "بدون مبردات" : "Zero chillers or towers" },
      ],
    },
    {
      id: "roPlant",
      title: locale === "ar" ? "محطة التحلية" : "RO Desalination",
      metric: `${step.ro_feed_temp_c.toFixed(1)} °C`,
      sublabel: step.ro_plant_online
        ? locale === "ar"
          ? `هامش +${marginC.toFixed(1)}°`
          : `+${marginC.toFixed(1)} °C margin`
        : locale === "ar"
          ? "تحويل للمصب"
          : "Bypass active",
      accent: roColor,
      tint: isGuardActive ? "var(--thermal-tint)" : "var(--safe-tint)",
      icon: <Gauge className="w-4 h-4" />,
      hoverDetails: [
        { label: locale === "ar" ? "الحد الأقصى" : "Hard safety cap", value: "35.0 °C" },
        { label: locale === "ar" ? "الارتفاع الحراري" : "Temp rise", value: `+${(step.ro_feed_temp_c - step.seawater_intake_temp_c).toFixed(1)} K` },
        { label: locale === "ar" ? "حالة المحطة" : "Plant status", value: step.ro_plant_online ? "Online" : "Tripped (Outfall bypass)" },
      ],
    },
    {
      id: "city",
      title: locale === "ar" ? "مياه المدينة" : "City Supply",
      metric: `${Math.round(step.drinking_water_m3_hr).toLocaleString()} m³/h`,
      sublabel: `${(site.ro_recovery_ratio * 100).toFixed(0)}% recovery`,
      accent: "var(--ocean-deep)",
      tint: "var(--ocean-tint)",
      icon: <Droplets className="w-4 h-4" />,
      hoverDetails: [
        { label: locale === "ar" ? "المصب القائم" : "Existing outfall", value: `${Math.round(step.brine_outfall_m3_hr).toLocaleString()} m³/hr brine` },
        { label: locale === "ar" ? "الإنتاج اليومي" : "Daily potable", value: `${Math.round(step.drinking_water_m3_hr * 24).toLocaleString()} m³/day` },
        { label: locale === "ar" ? "الشبكة" : "Grid", value: step.ro_plant_online ? "Delivering" : "Standby" },
      ],
    },
  ];

  return (
    <section
      aria-label={t.stages.intake}
      className="smooth-card p-6 overflow-visible"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            {locale === "ar"
              ? "مسار المياه والطاقة — من عمق البحر الأحمر إلى المدينة"
              : "Bathymetric-to-City Thermal Flow"}
          </h2>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            {locale === "ar"
              ? "مرّر المؤشر فوق أي مرحلة لعرض القياسات الهندسية التفصيلية"
              : "Hover over any stage to inspect live hydraulic and thermal telemetry"}
          </p>
        </div>
        <span className="rounded-full bg-[var(--ocean-tint)] px-3 py-1 text-xs font-medium text-[var(--ocean-deep)] tabular-nums">
          {locale === "ar" ? site.name_ar : site.name_en} · {step.time_label}
        </span>
      </div>

      {/* Smooth 5-Stage Flow with Hover Popovers */}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
        {/* Soft Animated Flow Connector behind cards on desktop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 12"
          preserveAspectRatio="none"
          className="hidden lg:block pointer-events-none absolute left-10 right-10 top-1/2 -translate-y-1/2 h-3 w-[calc(100%-5rem)] z-0"
        >
          <line
            x1="0"
            y1="6"
            x2="1000"
            y2="6"
            stroke="var(--ocean-deep)"
            strokeWidth="3"
            opacity="0.14"
          />
          <line
            x1="0"
            y1="6"
            x2="1000"
            y2="6"
            stroke={isGuardActive ? "var(--thermal-rise)" : "var(--ocean-deep)"}
            strokeWidth="2.5"
            className="flow-stream"
          />
        </svg>

        {stages.map((st) => {
          const isHovered = hoveredStage === st.id;
          return (
            <div
              key={st.id}
              onMouseEnter={() => setHoveredStage(st.id)}
              onMouseLeave={() => setHoveredStage(null)}
              onFocus={() => setHoveredStage(st.id)}
              onBlur={() => setHoveredStage(null)}
              tabIndex={0}
              className="relative z-10 rounded-2xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between smooth-card-interactive cursor-default focus-visible:outline-2 focus-visible:outline-[var(--ocean-deep)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  {st.title}
                </span>
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: st.tint, color: st.accent }}
                >
                  {st.icon}
                </span>
              </div>

              <div className="mt-4">
                <div
                  className="text-2xl font-semibold tracking-tight tabular-nums"
                  style={{ color: st.id === "roPlant" ? roColor : "var(--ink-primary)" }}
                >
                  {st.metric}
                </div>
                <div className="text-xs text-[var(--ink-secondary)] mt-1">
                  {st.sublabel}
                </div>
              </div>

              {st.id === "roPlant" && (
                <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${feedPct}%`, backgroundColor: roColor }}
                  />
                </div>
              )}

              {/* Smooth Hover Popover with Related Details */}
              {isHovered && (
                <div
                  role="tooltip"
                  className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+10px)] z-50 w-56 rounded-xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-3.5 shadow-xl pointer-events-none"
                >
                  <div className="text-xs font-semibold text-[var(--ink-primary)] pb-2 mb-2 border-b border-[var(--hairline)]">
                    {st.title}
                  </div>
                  <div className="space-y-1.5">
                    {st.hoverDetails.map((d) => (
                      <div
                        key={d.label}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-[var(--ink-secondary)]">
                          {d.label}
                        </span>
                        <span className="font-medium text-[var(--ink-primary)] tabular-nums">
                          {d.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
