"use client";

import React, { useState } from "react";
import type { Locale, SimulationSummary } from "@/lib/types";

interface Vision2030AndRoiProps {
  summary: SimulationSummary;
  locale: Locale;
}

export function Vision2030AndRoi({ summary, locale }: Vision2030AndRoiProps) {
  const [scaleMw, setScaleMw] = useState<number>(1500);
  const [pipeCostPerKmM, setPipeCostPerKmM] = useState<number>(6.5);
  const [tariffUsdKwh, setTariffUsdKwh] = useState<number>(0.06);

  const scaleFactor = scaleMw / 100;
  const nationalElecSavedTwh =
    (summary.annual_electricity_saved_gwh * scaleFactor) / 1000;
  const nationalWaterNotEvapMm3 =
    (summary.annual_water_not_evaporated_m3 * scaleFactor) / 1_000_000;
  const nationalDrinkingM3Day = Math.round(
    summary.daily_drinking_water_m3 * scaleFactor
  );
  const nationalPeopleServedM =
    (summary.people_served_estimate * scaleFactor) / 1_000_000;

  const pipeCapexM = summary.pipe_length_km * pipeCostPerKmM;
  const titaniumHxCapexM = 18.0;
  const nahlCapexM = pipeCapexM + titaniumHxCapexM;
  const avoidedChillerCapexM = 45.0;
  const netDeltaCapexM = nahlCapexM - avoidedChillerCapexM;

  const annualElecSavingsM =
    (summary.annual_electricity_saved_gwh * 1_000_000 * tariffUsdKwh) /
    1_000_000;
  const annualWaterSavingsM =
    (summary.annual_water_not_evaporated_m3 * 1.15) / 1_000_000;
  const totalAnnualOpexSavingsM = annualElecSavingsM + annualWaterSavingsM;
  const simplePaybackYears =
    netDeltaCapexM <= 0
      ? 0
      : netDeltaCapexM / Math.max(0.1, totalAnnualOpexSavingsM);
  const tenYearNetSavingsM = totalAnnualOpexSavingsM * 10 - netDeltaCapexM;

  return (
    <div className="space-y-6">
      {/* Vision 2030 National Scale Simulator */}
      <section className="smooth-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--hairline)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "محاكي الأثر الوطني — رؤية السعودية ٢٠٣٠"
                : "Vision 2030 National Scale Simulator"}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              {locale === "ar"
                ? "تدرج من نموذج رابغ (١٠٠ ميجاواط) إلى مستهدف ٢٠٣٠ (١٫٥ جيجاواط) وحتى السقف النظري (١٩ جيجاواط)"
                : "Scale from the 100 MW Rabigh pilot to Saudi Arabia's 1.5 GW target and 19 GW theoretical ceiling"}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "100 MW Pilot", val: 100 },
              { label: "1.5 GW (2030)", val: 1500 },
              { label: "19 GW Ceiling", val: 19000 },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => setScaleMw(preset.val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  scaleMw === preset.val
                    ? "bg-[var(--ocean-deep)] text-white shadow-sm"
                    : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs mb-2">
            <label
              htmlFor="scale-mw-slider"
              className="font-medium text-[var(--ink-primary)]"
            >
              {locale === "ar"
                ? "إجمالي قدرة مراكز البيانات المبردة بنَهَل"
                : "Deployed NAHL AI data-center capacity"}
            </label>
            <span className="font-semibold text-[var(--ocean-deep)] tabular-nums">
              {scaleMw >= 1000
                ? `${(scaleMw / 1000).toFixed(2)} GW`
                : `${scaleMw} MW`}
            </span>
          </div>
          <input
            id="scale-mw-slider"
            type="range"
            min={100}
            max={19000}
            step={100}
            value={scaleMw}
            onChange={(e) => setScaleMw(Number(e.target.value))}
            className="w-full accent-[var(--ocean-deep)] cursor-pointer"
          />
        </div>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              {locale === "ar" ? "الكهرباء الموفرة سنوياً" : "Annual power saved"}
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-[var(--ocean-deep)] tabular-nums">
              {nationalElecSavedTwh.toFixed(2)} TWh/yr
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              {locale === "ar" ? "المياه غير المتبخرة" : "Water not evaporated"}
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-[var(--safe-green)] tabular-nums">
              {nationalWaterNotEvapMm3.toFixed(1)}M m³/yr
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              {locale === "ar" ? "إنتاج مياه الشرب" : "Drinking water"}
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-[var(--ink-primary)] tabular-nums">
              {(nationalDrinkingM3Day / 1_000_000).toFixed(2)}M m³/d
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              {locale === "ar" ? "المستفيدون يومياً" : "Citizens supplied"}
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-[var(--ink-primary)] tabular-nums">
              {nationalPeopleServedM.toFixed(2)}M people
            </div>
          </div>
        </div>
      </section>

      {/* 100 MW CAPEX & 10-Year ROI Economics */}
      <section className="smooth-card p-6">
        <div className="pb-5 border-b border-[var(--hairline)]">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            {locale === "ar"
              ? "النموذج المالي والتكاليف الرأسمالية لـ ١٠٠ ميجاواط"
              : "100 MW CAPEX & 10-Year ROI Economics"}
          </h2>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            {locale === "ar"
              ? "مقارنة تكلفة أنبوب السحب العميق ومبادلات التيتانيوم مقابل المبردات الكهربائية التقليدية"
              : `Site pipe length: ${summary.pipe_length_km} km. Compares HDPE deep intake + Titanium HX against avoided chillers & towers.`}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="pipe-cost-slider" className="font-medium">
                {locale === "ar"
                  ? "تكلفة الأنبوب البحري العميق (مليون دولار/كم)"
                  : "Deep intake pipe cost ($M / km)"}
              </label>
              <span className="font-semibold text-[var(--ocean-deep)] tabular-nums">
                ${pipeCostPerKmM.toFixed(1)}M / km
              </span>
            </div>
            <input
              id="pipe-cost-slider"
              type="range"
              min={3.5}
              max={12.0}
              step={0.5}
              value={pipeCostPerKmM}
              onChange={(e) => setPipeCostPerKmM(Number(e.target.value))}
              className="w-full accent-[var(--ocean-deep)] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="tariff-slider" className="font-medium">
                {locale === "ar"
                  ? "تعرفة الكهرباء الصناعية (دولار/كيلوواط ساعة)"
                  : "Industrial electricity tariff ($ / kWh)"}
              </label>
              <span className="font-semibold text-[var(--ocean-deep)] tabular-nums">
                ${tariffUsdKwh.toFixed(3)} / kWh
              </span>
            </div>
            <input
              id="tariff-slider"
              type="range"
              min={0.04}
              max={0.12}
              step={0.005}
              value={tariffUsdKwh}
              onChange={(e) => setTariffUsdKwh(Number(e.target.value))}
              className="w-full accent-[var(--ocean-deep)] cursor-pointer"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              NAHL cooling CAPEX
            </div>
            <div className="mt-1.5 text-xl font-semibold text-[var(--ink-primary)] tabular-nums">
              ${nahlCapexM.toFixed(1)}M
            </div>
            <div className="text-xs text-[var(--ink-secondary)] mt-1">
              Pipe ${pipeCapexM.toFixed(1)}M + Ti HX $18M
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              Annual OpEx savings
            </div>
            <div className="mt-1.5 text-xl font-semibold text-[var(--safe-green)] tabular-nums">
              ${totalAnnualOpexSavingsM.toFixed(1)}M / yr
            </div>
            <div className="text-xs text-[var(--ink-secondary)] mt-1">
              Power ${annualElecSavingsM.toFixed(1)}M + Water ${annualWaterSavingsM.toFixed(1)}M
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--ink-secondary)]">
              Incremental payback
            </div>
            <div className="mt-1.5 text-xl font-semibold text-[var(--ocean-deep)] tabular-nums">
              {simplePaybackYears === 0
                ? "Day-1 positive"
                : `${simplePaybackYears.toFixed(1)} yrs`}
            </div>
            <div className="text-xs text-[var(--ink-secondary)] mt-1">
              vs $45M avoided chillers
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--ocean-deep)]/25 bg-[var(--ocean-tint)] p-4">
            <div className="text-xs font-medium text-[var(--ocean-deep)]">
              10-year net savings
            </div>
            <div className="mt-1.5 text-xl font-semibold text-[var(--ocean-deep)] tabular-nums">
              ${tenYearNetSavingsM.toFixed(0)}M
            </div>
            <div className="text-xs text-[var(--ink-secondary)] mt-1">
              Per 100 MW AI campus
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
