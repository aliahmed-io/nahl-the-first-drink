"use client";

import React, { useState } from "react";
import { Compass } from "lucide-react";
import type { Locale } from "@/lib/types";

export type TourStepId = 0 | 1 | 2 | 3;

interface JudgeTourBannerProps {
  activeStep: TourStepId | null;
  onSelectStep: (step: TourStepId) => void;
  locale: Locale;
}

const TOUR_STEPS: Array<{
  id: TourStepId;
  label_en: string;
  label_ar: string;
  caption_en: string;
  caption_ar: string;
}> = [
  {
    id: 0,
    label_en: "1. The First Drink",
    label_ar: "١. الشربة الأولى",
    caption_en:
      "Nominal 100 MW at Rabigh: 21.4 °C deep intake cools 32 °C AI chips, then feeds RO at 29.5 °C (PUE 1.06 vs 1.50).",
    caption_ar:
      "تشغيل طبيعي ١٠٠ ميجاواط في رابغ: سحب عميق ٢١٫٤ مئوية يبرد الرقائق ثم يغذي التحلية عند ٢٩٫٥ مئوية.",
  },
  {
    id: 1,
    label_en: "2. Heatwave Guard",
    label_ar: "٢. حماية موجة الحر",
    caption_en:
      "Watch the dashed 'No AI' curve breach 35 °C while NAHL MPC blends deep cold water to hold 0 thermal violations.",
    caption_ar:
      "شاهد المنحنى غير المتحكم يتجاوز ٣٥ مئوية بينما يخلط متحكم نَهَل المياه العميقة لحماية الأغشية.",
  },
  {
    id: 2,
    label_en: "3. RO Trip Fail-Safe",
    label_ar: "٣. طوارئ توقف المحطة",
    caption_en:
      "Unplanned RO shutdown at 14:00 AST: MPC caps GPUs to 70% checkpoints and diverts flow via the existing outfall.",
    caption_ar:
      "توقف مفاجئ للتحلية ١٤:٠٠: يخفض المتحكم المعالجات إلى ٧٠٪ ويحول التدفق عبر المصب القائم.",
  },
  {
    id: 3,
    label_en: "4. Vision 2030 Scale",
    label_ar: "٤. نطاق رؤية ٢٠٣٠",
    caption_en:
      "Scale from 100 MW pilot to Saudi Arabia's 1.5 GW target and compute 10-year CAPEX payback vs Gulf chillers.",
    caption_ar:
      "توسع من ١٠٠ ميجاواط إلى مستهدف المملكة ١٫٥ جيجاواط واحسب العائد المالي لعشر سنوات.",
  },
];

export function JudgeTourBanner({
  activeStep,
  onSelectStep,
  locale,
}: JudgeTourBannerProps) {
  const [hoveredStep, setHoveredStep] = useState<TourStepId | null>(null);
  const preview =
    hoveredStep !== null
      ? TOUR_STEPS[hoveredStep]
      : activeStep !== null
        ? TOUR_STEPS[activeStep]
        : null;

  return (
    <section
      aria-label="Guided Pitch Tour"
      className="smooth-card px-5 py-3 flex flex-col gap-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ocean-deep)]">
          <Compass className="w-4 h-4 shrink-0" />
          <span>
            {locale === "ar" ? "جولة العرض التفاعلية" : "Guided Pitch Tour"}
          </span>
          {preview && (
            <span className="hidden xl:inline text-xs font-normal text-[var(--ink-secondary)] ml-2">
              {locale === "ar" ? preview.caption_ar : preview.caption_en}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TOUR_STEPS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onSelectStep(st.id)}
              onMouseEnter={() => setHoveredStep(st.id)}
              onMouseLeave={() => setHoveredStep(null)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                activeStep === st.id
                  ? "bg-[var(--ocean-deep)] text-white shadow-sm"
                  : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--ocean-tint)]"
              }`}
            >
              {locale === "ar" ? st.label_ar : st.label_en}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
