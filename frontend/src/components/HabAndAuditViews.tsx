"use client";

import React, { useState } from "react";
import type { AuditLedgerItem, Locale, SiteProfile } from "@/lib/types";

const JUDGE_QA: Array<{
  q_en: string;
  q_ar: string;
  a_en: string;
  a_ar: string;
}> = [
  {
    q_en: "What if the RO desalination plant shuts down unexpectedly?",
    q_ar: "ماذا يحدث إذا توقفت محطة التحلية فجأة؟",
    a_en: "Dual fail-safe: MPC caps flexible AI training GPUs to 70% at the next checkpoint within 60s, while seawater bypasses the RO plant through its existing NCEC-permitted outfall with dry-cooler trim.",
    a_ar: "حماية مزدوجة: يخفض المتحكم طاقة المعالجات إلى ٧٠٪ عند أقرب نقطة حفظ خلال ٦٠ ثانية، ويتم تحويل المياه عبر المصب القائم للمحطة.",
  },
  {
    q_en: "Is the warmed brine discharge harmful to Red Sea marine life?",
    q_ar: "هل تصريف المحلول الملحي الدافئ يضر بالحياة البحرية؟",
    a_en: "RO feed stays at ~29 °C nominal (strictly <= 35 °C) — cooler than the 34.6 °C Red Sea summer surface peak recorded at Qunfudah. Brine exits via the plant's existing diffuser outfall.",
    a_ar: "تظل حرارة التغذية عند ٢٩ مئوية (وأقل من ٣٥ مئوية دائماً)، وهي أبرد من ذروة السطح المسجلة (٣٤٫٦ مئوية)، وتخرج عبر المصب القائم.",
  },
  {
    q_en: "How long is the 200 m deep intake pipe and does pumping ruin PUE <= 1.10?",
    q_ar: "ما طول أنبوب السحب العميق وهل يرفع الضخ معامل كفاءة الطاقة؟",
    a_en: "At NEOM/Oxagon the 200 m contour is ~3.2 km offshore; at Rabigh ~8.5 km. Darcy-Weisbach modeling shows ~0.7–1.2 MW pumping for 2.6 m³/s (<1.2% of 100 MW IT load), keeping total PUE at 1.05–1.08.",
    a_ar: "في نيوم تبلغ المسافة ~٣٫٢ كم وفي رابغ ~٨٫٥ كم. طاقة الضخ لا تتجاوز ١٫٢٪ من الحمل، مما يبقي معامل كفاءة الطاقة دون ١٫١٠.",
  },
  {
    q_en: "Why not just use solar power with conventional electric chillers?",
    q_ar: "لماذا لا نستخدم الطاقة الشمسية مع المبردات الكهربائية التقليدية؟",
    a_en: "Solar + chillers still consume ~350 GWh/yr of clean electricity and evaporate ~736,000 m³/yr of desalinated water in cooling towers. NAHL frees that electricity for compute and evaporates zero water.",
    a_ar: "المبردات تستهلك ~٣٥٠ جيجاواط ساعة/سنة وتبخر ~٧٣٦ ألف م³/سنة من المياه المحلاة. نَهَل يلغي التبخر ويوفر الكهرباء للحوسبة.",
  },
  {
    q_en: "Who pays for the infrastructure and what is the business model?",
    q_ar: "من يمول البنية التحتية وما هو نموذج العمل؟",
    a_en: "Co-location Cooling-as-a-Service: data-center operator (HUMAIN / DataVolt) funds titanium HX & tie-in and pays a thermal fee; RO plant (ACWA Power / SWPC / ENOWA) gets pre-warmed feed + free AI HAB/thermal guard.",
    a_ar: "نموذج تبريد كخدمة: مشغل مركز البيانات يمول المبادلات ويدفع رسوم التبريد، بينما تحصل محطة التحلية على مياه دافئة وحماية ذكية مجانية.",
  },
  {
    q_en: "Why did classic deep seawater air-conditioning (SWAC) fail in the Red Sea?",
    q_ar: "لماذا لم تنجح تقنية التبريد البحري العميق التقليدية في البحر الأحمر؟",
    a_en: "Classic SWAC requires ~5 °C deep ocean water, whereas the Red Sea floors at ~21 °C. NAHL succeeds because modern direct-to-chip AI liquid cooling operates at 32 °C supply — making 21 °C an ideal sink.",
    a_ar: "التقنية التقليدية تتطلب ٥ مئوية بينما قاع البحر الأحمر ٢١ مئوية. نَهَل ينجح لأن الرقائق الحديثة تعمل بسائل تبريد ٣٢ مئوية.",
  },
];

export function HabIntelView({
  site,
  locale,
}: {
  site: SiteProfile;
  locale: Locale;
}) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const months = [
    { m: "Jan", chl: 2.4, risk: "High", action: "Pre-emptive 85% GPU cap ready" },
    { m: "Feb", chl: 2.8, risk: "Peak", action: "Deep -200 m intake avoids surface bloom" },
    { m: "Mar", chl: 2.3, risk: "High", action: "Active satellite Chl-a watch" },
    { m: "Apr", chl: 1.2, risk: "Moderate", action: "Nominal cooling" },
    { m: "May", chl: 0.7, risk: "Low", action: "Nominal cooling" },
    { m: "Jun", chl: 0.5, risk: "Low", action: "Nominal cooling" },
    { m: "Jul", chl: 0.4, risk: "Low", action: "Nominal cooling" },
    { m: "Aug", chl: 0.5, risk: "Low", action: "Nominal cooling" },
    { m: "Sep", chl: 0.6, risk: "Low", action: "Nominal cooling" },
    { m: "Oct", chl: 0.9, risk: "Low", action: "Nominal cooling" },
    { m: "Nov", chl: 1.5, risk: "Moderate", action: "Pre-season bloom monitoring" },
    { m: "Dec", chl: 2.2, risk: "High", action: "Peak Red Sea HAB season begins" },
  ];

  const activeMonth = months.find((x) => x.m === hoveredMonth) ?? null;

  return (
    <div className="space-y-6">
      <section className="smooth-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "رصد المد الأحمر عبر الأقمار الصناعية (NASA Ocean Colour Chl-a)"
                : "Satellite Chlorophyll-a & Harmful Algal Bloom Risk"}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              {locale === "ar"
                ? "ذروة الخطر بين ديسمبر ومارس في البحر الأحمر؛ مرّر المؤشر على أي شهر لعرض التوصية"
                : `Red Sea RO plants face peak HAB risk Dec–Mar (DWT 2018, Gomaa et al.). Site peak: ${site.hab_peak_chl_a_mg_m3.toFixed(1)} mg/m³.`}
            </p>
          </div>
          {activeMonth && (
            <div className="rounded-full bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] tabular-nums">
              {activeMonth.m}: {activeMonth.chl.toFixed(1)} mg/m³ ({activeMonth.risk}) — {activeMonth.action}
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-6 sm:grid-cols-12 gap-2.5 items-end h-44 pt-4 border-b border-[var(--hairline)]">
          {months.map((item) => {
            const pct = Math.min(100, Math.round((item.chl / 3.2) * 100));
            const isPeak = item.chl >= 2.0;
            const isHovered = hoveredMonth === item.m;
            return (
              <div
                key={item.m}
                onMouseEnter={() => setHoveredMonth(item.m)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer"
              >
                <span className="text-[11px] font-medium text-[var(--ink-secondary)] tabular-nums">
                  {item.chl.toFixed(1)}
                </span>
                <div
                  className="w-full rounded-t-lg transition-all duration-200"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: isPeak
                      ? "var(--bloom-risk)"
                      : "var(--ocean-deep)",
                    opacity: isHovered ? 1 : isPeak ? 0.85 : 0.6,
                  }}
                />
                <span className="text-xs text-[var(--ink-secondary)] pb-1">
                  {item.m}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function JudgeAuditView({
  ledger,
  locale,
}: {
  ledger: AuditLedgerItem[];
  locale: Locale;
}) {
  return (
    <div className="space-y-6">
      <section className="smooth-card overflow-hidden">
        <div className="p-6 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "سجل التحقق الهندسي: المصادر مقابل الافتراضات"
                : "Section 2 Evidence Ledger: Sourced vs. Assumed vs. Modeled"}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "كل رقم موثق بمصدره العلمي أو افتراضه الهندسي"
                : "Every figure tagged with its published basis or engineering assumption"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full bg-[var(--ocean-deep)] px-4 py-1.5 text-xs font-medium text-white hover:opacity-95 transition-opacity cursor-pointer"
          >
            {locale === "ar"
              ? "طباعة / حفظ PDF للتحكيم"
              : "Print / Save Judge Brief (PDF)"}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right border-collapse text-sm">
            <thead>
              <tr className="bg-[var(--bg-subtle)] text-xs text-[var(--ink-secondary)]">
                <th className="py-3 px-6 font-medium">
                  {locale === "ar" ? "المؤشر" : "Metric"}
                </th>
                <th className="py-3 px-4 font-medium">
                  {locale === "ar" ? "القيمة" : "Value"}
                </th>
                <th className="py-3 px-4 font-medium">
                  {locale === "ar" ? "التصنيف" : "Type"}
                </th>
                <th className="py-3 px-6 font-medium">
                  {locale === "ar" ? "المرجع" : "Basis"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {ledger.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="font-medium text-[var(--ink-primary)]">
                      {locale === "ar" ? row.metric_ar : row.metric_en}
                    </div>
                    <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      {row.judge_note}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-[var(--ocean-deep)] tabular-nums">
                    {row.value}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor:
                          row.evidence_type === "Sourced"
                            ? "var(--ocean-tint)"
                            : row.evidence_type === "Assumption"
                              ? "var(--bloom-tint)"
                              : "var(--safe-tint)",
                        color:
                          row.evidence_type === "Sourced"
                            ? "var(--ocean-deep)"
                            : row.evidence_type === "Assumption"
                              ? "var(--bloom-risk)"
                              : "var(--safe-green)",
                      }}
                    >
                      {row.evidence_type}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-xs text-[var(--ink-secondary)]">
                    {row.basis}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {JUDGE_QA.map((item) => (
          <article key={item.q_en} className="smooth-card p-5">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {locale === "ar" ? item.q_ar : item.q_en}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {locale === "ar" ? item.a_ar : item.a_en}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
