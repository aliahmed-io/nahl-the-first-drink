"use client";

import React, { useState } from "react";
import type { Locale, SimulationSummary, SiteProfile } from "@/lib/types";

interface SitesExplorerProps {
  sites: SiteProfile[];
  selectedSiteId: string;
  onSelectSite: (siteId: string) => void;
  pipeLengthKm: number;
  pipeDiameterM: number;
  onChangePipe: (lengthKm: number, diameterM: number) => void;
  summary: SimulationSummary;
  locale: Locale;
}

// Accurate real-world Red Sea coordinates (lat °N, lon °E)
const SITE_COORDS: Record<string, { lat: number; lon: number }> = {
  neom_oxagon: { lat: 28.05, lon: 34.82 },
  yanbu: { lat: 24.09, lon: 38.06 },
  rabigh: { lat: 22.8, lon: 39.03 },
  jeddah: { lat: 21.49, lon: 39.19 },
  shuqaiq: { lat: 17.72, lon: 42.02 },
};

// Saudi Red Sea coastline polyline in real (lat, lon)
const SAUDI_COAST_LATLON: Array<[number, number]> = [
  [29.5, 34.95], // Gulf of Aqaba head
  [28.1, 34.65], // Straits of Tiran / NEOM
  [27.3, 35.65], // Duba
  [26.2, 36.45], // Al Wajh
  [25.0, 37.25], // Umluj
  [24.09, 38.06], // Yanbu
  [22.8, 39.03], // Rabigh
  [21.49, 39.19], // Jeddah
  [20.15, 40.25], // Al Lith
  [19.12, 41.08], // Al Qunfudhah
  [17.72, 42.02], // Shuqaiq
  [16.88, 42.55], // Jazan
];

const EGYPT_SUDAN_COAST_LATLON: Array<[number, number]> = [
  [29.5, 34.8],
  [27.8, 34.25],
  [27.2, 33.85],
  [25.5, 34.65],
  [23.5, 35.55],
  [21.5, 36.85],
  [19.6, 37.22],
  [17.5, 38.6],
  [16.5, 39.2],
];

function projectLatLon(lat: number, lon: number): { x: number; y: number } {
  // Linear equirectangular projection calibrated for Red Sea (lat 16..30, lon 32.5..44)
  const x = 18 + ((lon - 32.5) / (44.0 - 32.5)) * 304;
  const y = 16 + ((30.0 - lat) / (30.0 - 16.0)) * 284;
  return { x, y };
}

export function SitesExplorer({
  sites,
  selectedSiteId,
  onSelectSite,
  pipeLengthKm,
  pipeDiameterM,
  onChangePipe,
  summary,
  locale,
}: SitesExplorerProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [hoveredDepthIdx, setHoveredDepthIdx] = useState<number | null>(null);

  const activeSite =
    sites.find((s) => s.id === selectedSiteId) ?? sites[0]!;

  // Build accurate projected coastline polygons
  const saudiPts = SAUDI_COAST_LATLON.map(([lat, lon]) =>
    projectLatLon(lat, lon)
  );
  const saudiLandPath =
    `M ${saudiPts[0]!.x.toFixed(1)} 0 ` +
    saudiPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
    ` L 340 315 L 340 0 Z`;

  const westPts = EGYPT_SUDAN_COAST_LATLON.map(([lat, lon]) =>
    projectLatLon(lat, lon)
  );
  const westLandPath =
    `M 0 0 L ${westPts[0]!.x.toFixed(1)} 0 ` +
    westPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
    ` L 0 315 Z`;

  // Accurate Bathymetry Profile: X = 0..15 km, Y = 0..-300 m
  const bathX = (km: number) => 46 + (Math.min(15, km) / 15) * 290;
  const bathY = (depthM: number) => 24 + (depthM / 300) * 160;
  const intakeX = bathX(pipeLengthKm);
  const intakeY = bathY(200);

  // Accurate Thermocline Profile: X = 18..36 °C, Y = 0..300 m
  const depths = [0, 30, 60, 100, 150, 200, 250, 300];
  const summerTemps = [
    activeSite.surface_temp_peak_c,
    activeSite.surface_temp_peak_c - 1.2,
    activeSite.surface_temp_peak_c - 4.4,
    activeSite.deep_temp_summer_c + 4.2,
    activeSite.deep_temp_summer_c + 1.3,
    activeSite.deep_temp_summer_c,
    activeSite.deep_temp_summer_c - 0.1,
    activeSite.deep_temp_summer_c - 0.15,
  ];
  const winterTemps = [
    activeSite.surface_temp_peak_c - 7.8,
    activeSite.surface_temp_peak_c - 8.0,
    activeSite.deep_temp_winter_c + 3.4,
    activeSite.deep_temp_winter_c + 1.9,
    activeSite.deep_temp_winter_c + 0.6,
    activeSite.deep_temp_winter_c,
    activeSite.deep_temp_winter_c,
    activeSite.deep_temp_winter_c - 0.1,
  ];

  const tx = (temp: number) => 46 + ((temp - 18) / (36 - 18)) * 290;
  const dy = (depth: number) => 24 + (depth / 300) * 160;

  const summerPath = depths
    .map(
      (d, i) =>
        `${i === 0 ? "M" : "L"} ${tx(summerTemps[i]!).toFixed(1)} ${dy(d).toFixed(1)}`
    )
    .join(" ");
  const winterPath = depths
    .map(
      (d, i) =>
        `${i === 0 ? "M" : "L"} ${tx(winterTemps[i]!).toFixed(1)} ${dy(d).toFixed(1)}`
    )
    .join(" ");

  const hoveredSite = sites.find((s) => s.id === hoveredPinId) ?? null;

  return (
    <div className="space-y-6">
      {/* Row 1: Geographic Map + Accurate Bathymetry + Accurate Thermocline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Accurate Lat/Lon Projected Red Sea Map */}
        <section className="smooth-card p-5 flex flex-col justify-between relative">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "خريطة ساحل البحر الأحمر (إحداثيات حقيقية)"
                : "Red Sea Coastline (Projected Lat/Lon)"}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "مرّر المؤشر أو انقر على أي موقع للمقارنة"
                : "Hover or click a site pin to inspect depth & capacity"}
            </p>
          </div>

          <div className="relative mt-3">
            <svg
              viewBox="0 0 340 315"
              className="w-full h-auto rounded-xl border border-[var(--hairline)] bg-[var(--ocean-tint)]"
              role="img"
              aria-label="Accurate lat/lon projected Red Sea desalination sites map"
            >
              {/* Lat/Lon Graticule */}
              {[20, 24, 28].map((lat) => {
                const y = projectLatLon(lat, 35).y;
                return (
                  <g key={lat}>
                    <line
                      x1="0"
                      y1={y}
                      x2="340"
                      y2={y}
                      stroke="var(--ocean-deep)"
                      opacity="0.12"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="6"
                      y={y - 3}
                      fontSize="9"
                      fill="var(--ink-secondary)"
                    >
                      {lat}°N
                    </text>
                  </g>
                );
              })}

              {/* Accurate Landmasses */}
              <path
                d={westLandPath}
                fill="var(--bg-subtle)"
                stroke="var(--hairline)"
                strokeWidth="1"
              />
              <path
                d={saudiLandPath}
                fill="var(--bg-surface)"
                stroke="var(--hairline)"
                strokeWidth="1.25"
              />

              <text
                x="232"
                y="110"
                fontSize="10"
                fontWeight="600"
                fill="var(--ink-secondary)"
              >
                Saudi Arabia
              </text>

              {/* Projected Site Pins */}
              {sites.map((s) => {
                const c = SITE_COORDS[s.id] ?? { lat: 22.8, lon: 39.03 };
                const p = projectLatLon(c.lat, c.lon);
                const isSelected = s.id === selectedSiteId;
                return (
                  <g
                    key={s.id}
                    onClick={() => onSelectSite(s.id)}
                    onMouseEnter={() => setHoveredPinId(s.id)}
                    onMouseLeave={() => setHoveredPinId(null)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && onSelectSite(s.id)}
                  >
                    {isSelected && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="11"
                        fill="var(--thermal-rise)"
                        opacity="0.2"
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSelected ? 5.5 : 4.2}
                      fill={
                        isSelected ? "var(--thermal-rise)" : "var(--ocean-deep)"
                      }
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={p.x + 9}
                      y={p.y + 3.5}
                      fontSize="10.5"
                      fontWeight={isSelected ? "700" : "500"}
                      fill={
                        isSelected
                          ? "var(--thermal-rise)"
                          : "var(--ink-primary)"
                      }
                    >
                      {s.name_en}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Popover for Map Pin */}
            {hoveredSite && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-3 shadow-lg text-xs">
                <div className="flex justify-between font-semibold text-[var(--ink-primary)]">
                  <span>{locale === "ar" ? hoveredSite.name_ar : hoveredSite.name_en}</span>
                  <span className="text-[var(--ocean-deep)]">
                    {hoveredSite.distance_to_200m_km} km to -200m
                  </span>
                </div>
                <div className="mt-1 text-[var(--ink-secondary)] flex justify-between">
                  <span>{hoveredSite.ro_plant_name}</span>
                  <span>{hoveredSite.ro_capacity_m3_day.toLocaleString()} m³/d</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Accurate Scaled Bathymetry Profile (0-15 km vs 0..-300 m) */}
        <section className="smooth-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "مقطع قاع البحر (٠–١٥ كم)"
                : "Seabed Bathymetry Profile"}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {activeSite.name_en}: {pipeLengthKm.toFixed(1)} km offshore to -200 m
            </p>
          </div>

          <svg
            viewBox="0 0 360 215"
            className="w-full h-auto mt-3"
            role="img"
            aria-label="Scaled seabed bathymetry profile from 0 to 15 km"
          >
            {/* Ocean */}
            <rect
              x="46"
              y="24"
              width="290"
              height="160"
              rx="6"
              fill="var(--ocean-tint)"
            />

            {/* Depth Gridlines */}
            {[0, 100, 200, 300].map((d) => (
              <g key={d}>
                <line
                  x1="46"
                  y1={bathY(d)}
                  x2="336"
                  y2={bathY(d)}
                  stroke={d === 200 ? "var(--ocean-deep)" : "var(--hairline)"}
                  strokeDasharray={d === 200 ? "4 3" : "none"}
                />
                <text
                  x="40"
                  y={bathY(d) + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--ink-secondary)"
                >
                  -{d}m
                </text>
              </g>
            ))}

            {/* Distance Ticks */}
            {[0, 5, 10, 15].map((km) => (
              <text
                key={km}
                x={bathX(km)}
                y="202"
                textAnchor="middle"
                fontSize="10"
                fill="var(--ink-secondary)"
              >
                {km} km
              </text>
            ))}

            {/* Smooth Seabed Curve */}
            <path
              d={`M 46 24 C ${(46 + (intakeX - 46) * 0.5).toFixed(1)} 36, ${(intakeX - 24).toFixed(1)} ${(intakeY - 10).toFixed(1)}, ${intakeX.toFixed(1)} ${intakeY.toFixed(1)} L 336 ${bathY(285).toFixed(1)} L 336 184 L 46 184 Z`}
              fill="var(--bg-subtle)"
              stroke="var(--ink-secondary)"
              strokeWidth="1.25"
            />

            {/* HDPE Intake Pipe */}
            <path
              d={`M 48 28 Q ${(48 + (intakeX - 48) * 0.45).toFixed(1)} ${(intakeY * 0.72).toFixed(1)} ${intakeX.toFixed(1)} ${intakeY.toFixed(1)}`}
              fill="none"
              stroke="var(--thermal-rise)"
              strokeWidth="2.75"
              strokeLinecap="round"
            />
            <circle
              cx={intakeX}
              cy={intakeY}
              r="5"
              fill="var(--thermal-rise)"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </svg>

          <p className="text-xs text-[var(--ink-secondary)] mt-2">
            {locale === "ar" ? activeSite.notes_ar : activeSite.notes_en}
          </p>
        </section>

        {/* Accurate Summer vs Winter Thermocline (0-300 m) with Hover Inspection */}
        <section className="smooth-card p-5 flex flex-col justify-between relative">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "الحرارة مقابل العمق (٠–٣٠٠ م)"
                : "Thermocline Profile (0–300 m)"}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "مرّر المؤشر على أي عمق للمقارنة بين الصيف والشتاء"
                : "Hover over depth points to compare summer vs. winter water"}
            </p>
          </div>

          <svg
            viewBox="0 0 360 215"
            className="w-full h-auto mt-3"
            role="img"
            aria-label="Accurate summer and winter Red Sea thermocline profile"
            onMouseLeave={() => setHoveredDepthIdx(null)}
          >
            {[0, 100, 200, 300].map((d) => (
              <g key={d}>
                <line
                  x1="46"
                  y1={dy(d)}
                  x2="336"
                  y2={dy(d)}
                  stroke={d === 200 ? "var(--ocean-deep)" : "var(--hairline)"}
                  strokeDasharray={d === 200 ? "4 3" : "none"}
                />
                <text
                  x="40"
                  y={dy(d) + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--ink-secondary)"
                >
                  -{d}m
                </text>
              </g>
            ))}

            {[20, 24, 28, 32, 36].map((temp) => (
              <text
                key={temp}
                x={tx(temp)}
                y="202"
                textAnchor="middle"
                fontSize="10"
                fill="var(--ink-secondary)"
              >
                {temp}°
              </text>
            ))}

            <path
              d={summerPath}
              fill="none"
              stroke="var(--thermal-rise)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d={winterPath}
              fill="none"
              stroke="var(--ocean-deep)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {depths.map((d, i) => (
              <g
                key={d}
                onMouseEnter={() => setHoveredDepthIdx(i)}
                className="cursor-pointer"
              >
                <rect
                  x="46"
                  y={dy(d) - 10}
                  width="290"
                  height="20"
                  fill="transparent"
                />
                <circle
                  cx={tx(summerTemps[i]!)}
                  cy={dy(d)}
                  r={hoveredDepthIdx === i ? 4.5 : 2.5}
                  fill="var(--thermal-rise)"
                />
                <circle
                  cx={tx(winterTemps[i]!)}
                  cy={dy(d)}
                  r={hoveredDepthIdx === i ? 4.5 : 2.5}
                  fill="var(--ocean-deep)"
                />
              </g>
            ))}
          </svg>

          {hoveredDepthIdx !== null ? (
            <div className="mt-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-1.5 text-xs flex justify-between tabular-nums">
              <span className="font-semibold text-[var(--ink-primary)]">
                Depth -{depths[hoveredDepthIdx]} m
              </span>
              <span className="text-[var(--thermal-rise)]">
                Summer {summerTemps[hoveredDepthIdx]!.toFixed(1)} °C
              </span>
              <span className="text-[var(--ocean-deep)]">
                Winter {winterTemps[hoveredDepthIdx]!.toFixed(1)} °C
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-xs text-[var(--ink-secondary)] mt-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--thermal-rise)]" />
                Summer peak
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--ocean-deep)]" />
                Winter
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Darcy-Weisbach Pipe Sensitivity */}
      <section className="smooth-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {locale === "ar"
                ? "حساسية طول الأنبوب وفقدان الضغط (Darcy-Weisbach)"
                : "Pipe Head-Loss & PUE Sensitivity"}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "اختبر المسافة إلى عمق ٢٠٠ م وقطر الأنبوب وتأثيرها المباشر على معامل كفاءة الطاقة"
                : "Test how offshore distance and HDPE pipe diameter impact pumping MW and facility PUE"}
            </p>
          </div>
          <div className="flex items-center gap-6 tabular-nums">
            <div>
              <span className="text-xs text-[var(--ink-secondary)] block">
                {locale === "ar" ? "طاقة الضخ" : "Pumping power"}
              </span>
              <span className="text-lg font-semibold text-[var(--ocean-deep)]">
                {summary.avg_pumping_mw.toFixed(2)} MW
              </span>
            </div>
            <div>
              <span className="text-xs text-[var(--ink-secondary)] block">
                {locale === "ar" ? "معامل الطاقة" : "Modeled PUE"}
              </span>
              <span
                className="text-lg font-semibold"
                style={{
                  color:
                    summary.avg_pue <= 1.1
                      ? "var(--safe-green)"
                      : "var(--thermal-rise)",
                }}
              >
                {summary.avg_pue.toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="pipe-len-slider" className="font-medium">
                {locale === "ar"
                  ? "المسافة إلى عمق ٢٠٠ م"
                  : "Distance to -200 m contour"}
              </label>
              <span className="font-semibold text-[var(--ocean-deep)] tabular-nums">
                {pipeLengthKm.toFixed(1)} km
              </span>
            </div>
            <input
              id="pipe-len-slider"
              type="range"
              min={1.0}
              max={15.0}
              step={0.5}
              value={pipeLengthKm}
              onChange={(e) =>
                onChangePipe(Number(e.target.value), pipeDiameterM)
              }
              className="w-full accent-[var(--ocean-deep)] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="pipe-diam-slider" className="font-medium">
                {locale === "ar" ? "قطر الأنبوب" : "HDPE pipe diameter"}
              </label>
              <span className="font-semibold text-[var(--ocean-deep)] tabular-nums">
                {pipeDiameterM.toFixed(1)} m
              </span>
            </div>
            <input
              id="pipe-diam-slider"
              type="range"
              min={1.2}
              max={2.4}
              step={0.1}
              value={pipeDiameterM}
              onChange={(e) =>
                onChangePipe(pipeLengthKm, Number(e.target.value))
              }
              className="w-full accent-[var(--ocean-deep)] cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Row 3: 5 Sites Comparison Table */}
      <section className="smooth-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--hairline)]">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            {locale === "ar"
              ? "مقارنة مواقع البحر الأحمر الخمسة"
              : "Candidate Red Sea Sites"}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right border-collapse text-sm">
            <thead>
              <tr className="bg-[var(--bg-subtle)] text-xs text-[var(--ink-secondary)]">
                <th className="py-3 px-6 font-medium">
                  {locale === "ar" ? "الموقع" : "Site"}
                </th>
                <th className="py-3 px-4 font-medium">
                  {locale === "ar" ? "القدرة" : "RO capacity"}
                </th>
                <th className="py-3 px-4 font-medium">
                  {locale === "ar" ? "عمق ٢٠٠ م" : "-200 m distance"}
                </th>
                <th className="py-3 px-4 font-medium">
                  {locale === "ar" ? "حرارة العمق" : "Deep temp"}
                </th>
                <th className="py-3 px-4 font-medium">
                  {locale === "ar" ? "الشركاء" : "Partners"}
                </th>
                <th className="py-3 px-6 font-medium">
                  {locale === "ar" ? "تحديد" : "Select"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {sites.map((s) => {
                const isSelected = s.id === selectedSiteId;
                return (
                  <tr
                    key={s.id}
                    className={
                      isSelected
                        ? "bg-[var(--ocean-tint)]"
                        : "hover:bg-[var(--bg-subtle)] transition-colors"
                    }
                  >
                    <td className="py-3 px-6">
                      <div className="font-semibold text-[var(--ink-primary)]">
                        {locale === "ar" ? s.name_ar : s.name_en}
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)]">
                        {s.ro_plant_name}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs tabular-nums">
                      {s.ro_capacity_m3_day.toLocaleString()} m³/d
                    </td>
                    <td className="py-3 px-4 text-xs tabular-nums">
                      {s.distance_to_200m_km.toFixed(1)} km
                    </td>
                    <td className="py-3 px-4 text-xs tabular-nums">
                      {s.deep_temp_winter_c.toFixed(1)}–{s.deep_temp_summer_c.toFixed(1)} °C
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--ink-secondary)]">
                      {s.partner_ecosystem}
                    </td>
                    <td className="py-3 px-6">
                      <button
                        type="button"
                        onClick={() => onSelectSite(s.id)}
                        className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[var(--ocean-deep)] text-white"
                            : "bg-[var(--bg-subtle)] text-[var(--ink-primary)] hover:bg-[var(--ocean-tint)]"
                        }`}
                      >
                        {isSelected
                          ? locale === "ar"
                            ? "نشط"
                            : "Active"
                          : locale === "ar"
                            ? "تحميل"
                            : "Load"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
