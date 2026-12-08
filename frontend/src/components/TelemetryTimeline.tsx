"use client";

import React, { useState } from "react";
import { Pause, Play } from "lucide-react";
import type { HourlyStep, Locale } from "@/lib/types";
import { DICTIONARY } from "@/lib/i18n";

interface TelemetryTimelineProps {
  hourly: HourlyStep[];
  selectedHour: number;
  onSelectHour: (hour: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  locale: Locale;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  let d = `M ${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function TelemetryTimeline({
  hourly,
  selectedHour,
  onSelectHour,
  isPlaying,
  onTogglePlay,
  locale,
}: TelemetryTimelineProps) {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const t = DICTIONARY[locale];

  const width = 760;
  const height = 240;
  const padL = 46;
  const padR = 20;
  const padT = 20;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minTemp = 15;
  const maxTemp = 45;

  const xFor = (hr: number) => padL + (hr / 23) * plotW;
  const yForTemp = (temp: number) =>
    padT +
    ((maxTemp - Math.min(maxTemp, Math.max(minTemp, temp))) /
      (maxTemp - minTemp)) *
      plotH;

  const feedPts = hourly.map((s) => ({
    x: xFor(s.hour),
    y: yForTemp(s.ro_feed_temp_c),
  }));
  const intakePts = hourly.map((s) => ({
    x: xFor(s.hour),
    y: yForTemp(s.seawater_intake_temp_c),
  }));
  const uncontrolledPts = hourly.map((s) => ({
    x: xFor(s.hour),
    y: yForTemp(s.uncontrolled_ro_feed_c),
  }));

  const feedPath = buildSmoothPath(feedPts);
  const intakePath = buildSmoothPath(intakePts);
  const uncontrolledPath = buildSmoothPath(uncontrolledPts);

  const capY = yForTemp(35.0);
  const activeHour = hoveredHour ?? selectedHour;
  const activeStep = hourly[activeHour] ?? hourly[0];
  const hasCounterfactualSpike = hourly.some(
    (s) => s.uncontrolled_ro_feed_c > 35.0
  );

  return (
    <section className="smooth-card p-6 relative">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            {locale === "ar"
              ? "مسار الحرارة خلال ٢٤ ساعة"
              : "24-Hour Thermal Trajectory"}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            {locale === "ar"
              ? "مرّر المؤشر على الرسم لعرض القيم الدقيقة لكل ساعة"
              : "Hover across the timeline to inspect hourly MPC protection vs. uncontrolled feed"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)] tabular-nums">
            {activeStep?.time_label}
          </span>
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ocean-deep)] px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-95 transition-opacity cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isPlaying ? t.controls.pause : t.controls.play}</span>
          </button>
        </div>
      </div>

      {/* Interactive Chart Container */}
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="24-hour RO feed and deep intake temperature chart"
          onMouseLeave={() => setHoveredHour(null)}
        >
          <defs>
            <linearGradient id="nahlFeedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--safe-green)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--safe-green)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* >35°C RO Membrane Danger Zone */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={Math.max(0, capY - padT)}
            rx="6"
            fill="var(--thermal-rise)"
            opacity="0.07"
          />

          {/* Horizontal Y-Axis Gridlines (15°C to 45°C, accurate 5°C steps) */}
          {[15, 20, 25, 30, 35, 40, 45].map((temp) => {
            const y = yForTemp(temp);
            return (
              <g key={temp}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={
                    temp === 35 ? "var(--thermal-rise)" : "var(--hairline)"
                  }
                  strokeDasharray={temp === 35 ? "6 4" : "none"}
                  strokeWidth={temp === 35 ? 1.5 : 1}
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill={
                    temp >= 35 ? "var(--thermal-rise)" : "var(--ink-secondary)"
                  }
                >
                  {temp}°
                </text>
              </g>
            );
          })}

          <text
            x={width - padR - 4}
            y={capY - 7}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="600"
            fill="var(--thermal-rise)"
          >
            35.0 °C RO hard cap
          </text>

          {/* Uncontrolled Counterfactual Curve */}
          {hasCounterfactualSpike && (
            <path
              d={uncontrolledPath}
              fill="none"
              stroke="var(--thermal-rise)"
              strokeWidth="2"
              strokeDasharray="5 5"
              opacity="0.75"
            />
          )}

          {/* Deep Intake Curve */}
          <path
            d={intakePath}
            fill="none"
            stroke="var(--ocean-deep)"
            strokeWidth="2.25"
          />

          {/* Controlled NAHL MPC Curve */}
          <path
            d={feedPath}
            fill="none"
            stroke="var(--safe-green)"
            strokeWidth="2.75"
          />

          {/* Active Crosshair */}
          {activeStep && (
            <g>
              <line
                x1={xFor(activeHour)}
                y1={padT}
                x2={xFor(activeHour)}
                y2={height - padB}
                stroke="var(--ink-secondary)"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.55"
              />
              {hasCounterfactualSpike && (
                <circle
                  cx={xFor(activeHour)}
                  cy={yForTemp(activeStep.uncontrolled_ro_feed_c)}
                  r="4"
                  fill="var(--thermal-rise)"
                />
              )}
              <circle
                cx={xFor(activeHour)}
                cy={yForTemp(activeStep.ro_feed_temp_c)}
                r="5"
                fill="var(--safe-green)"
                stroke="var(--bg-surface)"
                strokeWidth="2"
              />
              <circle
                cx={xFor(activeHour)}
                cy={yForTemp(activeStep.seawater_intake_temp_c)}
                r="4.5"
                fill="var(--ocean-deep)"
                stroke="var(--bg-surface)"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Invisible Hover Columns for Smooth Hour Inspection */}
          {hourly.map((s) => (
            <rect
              key={s.hour}
              x={xFor(s.hour) - plotW / 46}
              y={padT}
              width={plotW / 23}
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoveredHour(s.hour)}
              onClick={() => onSelectHour(s.hour)}
            />
          ))}

          {/* X Axis Hour Ticks */}
          {[0, 4, 8, 12, 16, 20, 23].map((hr) => (
            <text
              key={hr}
              x={xFor(hr)}
              y={height - 6}
              textAnchor="middle"
              fontSize="11"
              fill="var(--ink-secondary)"
            >
              {String(hr).padStart(2, "0")}:00
            </text>
          ))}
        </svg>

        {/* Floating Hover Tooltip */}
        {hoveredHour !== null && activeStep && (
          <div
            className="pointer-events-none absolute top-2 z-30 w-56 rounded-xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-3 shadow-lg text-xs"
            style={{
              left: hoveredHour > 14 ? "56px" : "auto",
              right: hoveredHour <= 14 ? "24px" : "auto",
            }}
          >
            <div className="font-semibold text-[var(--ink-primary)] pb-1.5 mb-1.5 border-b border-[var(--hairline)] flex justify-between">
              <span>{activeStep.time_label}</span>
              <span className="text-[var(--ocean-deep)]">
                GPU {activeStep.gpu_cap_pct.toFixed(0)}%
              </span>
            </div>
            <div className="space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[var(--ink-secondary)]">NAHL RO feed</span>
                <span className="font-semibold text-[var(--safe-green)]">
                  {activeStep.ro_feed_temp_c.toFixed(1)} °C
                </span>
              </div>
              {hasCounterfactualSpike && (
                <div className="flex justify-between">
                  <span className="text-[var(--ink-secondary)]">Without AI</span>
                  <span className="font-semibold text-[var(--thermal-rise)]">
                    {activeStep.uncontrolled_ro_feed_c.toFixed(1)} °C
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[var(--ink-secondary)]">Deep intake</span>
                <span className="font-medium text-[var(--ocean-deep)]">
                  {activeStep.seawater_intake_temp_c.toFixed(1)} °C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-secondary)]">Total flow</span>
                <span className="font-medium text-[var(--ink-primary)]">
                  {(activeStep.seawater_flow_m3_s + activeStep.blend_flow_m3_s).toFixed(2)} m³/s
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend & Smooth Scrubber */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--safe-green)]" />
            NAHL MPC feed
          </span>
          {hasCounterfactualSpike && (
            <span className="inline-flex items-center gap-1.5 text-[var(--thermal-rise)]">
              <span className="w-3 border-t-2 border-dashed border-[var(--thermal-rise)]" />
              Uncontrolled (no AI)
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--ocean-deep)]" />
            -200 m intake
          </span>
        </div>

        <input
          id="hour-scrubber"
          aria-label="Select hour of day"
          type="range"
          min={0}
          max={23}
          value={selectedHour}
          onChange={(e) => onSelectHour(Number(e.target.value))}
          className="w-48 sm:w-64 accent-[var(--ocean-deep)] cursor-pointer"
        />
      </div>
    </section>
  );
}
