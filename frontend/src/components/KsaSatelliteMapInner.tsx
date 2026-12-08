"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Cpu,
  Droplets,
  FileText,
  MapPin,
  Navigation,
  Waves,
  X,
} from "lucide-react";
import type { Locale, SiteProfile } from "@/lib/types";

interface KsaSatelliteMapInnerProps {
  sites: SiteProfile[];
  selectedSiteId: string;
  onSelectSite: (siteId: string) => void;
  onOpenInTwin: (siteId: string) => void;
  locale: Locale;
}

interface SiteGeoConfig {
  center: [number, number];
  dcCoords: [number, number];
  roCoords: [number, number];
  intakeCoords: [number, number];
  zonePolygon: Array<[number, number]>;
  zoneColor: string;
  zoneLabel: string;
  recommendations_en: string[];
  recommendations_ar: string[];
}

const SITE_GEO: Record<string, SiteGeoConfig> = {
  neom_oxagon: {
    center: [28.05, 34.82],
    dcCoords: [28.065, 34.87],
    roCoords: [28.045, 34.855],
    intakeCoords: [28.025, 34.78],
    zonePolygon: [
      [28.18, 34.62],
      [28.14, 34.84],
      [27.91, 34.86],
      [27.94, 34.60],
    ],
    zoneColor: "#22b0c7",
    zoneLabel: "Optimal Steep Shelf (3.2 km)",
    recommendations_en: [
      "Shortest offshore HDPE intake pipe (~3.2 km) due to steep northern Red Sea bathymetry.",
      "Co-locate 100 MW AI campus directly with ENOWA Oxagon desalination & DataVolt/HUMAIN grid.",
      "Lowest seasonal Chlorophyll-a bloom risk (1.4 mg/m³); enables 1.05 PUE year-round.",
    ],
    recommendations_ar: [
      "أقصر أنبوب سحب عميق (~٣٫٢ كم) بفضل الانحدار السريع شمال البحر الأحمر.",
      "موقع مثالي للتكامل بين محطة إينوا ومراكز بيانات أوكساچون.",
      "أقل مخاطر للمد الأحمر على الساحل مما يحافظ على معامل طاقة ١٫٠٥.",
    ],
  },
  yanbu: {
    center: [24.09, 38.06],
    dcCoords: [24.11, 38.11],
    roCoords: [24.08, 38.08],
    intakeCoords: [24.03, 37.98],
    zonePolygon: [
      [24.24, 37.78],
      [24.20, 38.04],
      [23.92, 38.06],
      [23.96, 37.76],
    ],
    zoneColor: "#32c487",
    zoneLabel: "Industrial Corridor (6.8 km)",
    recommendations_en: [
      "Leverage existing Yanbu industrial port maritime corridor to simplify deep-pipe permitting.",
      "Pair 1.7 m HDPE intake with Yanbu 4 IWP (450,000 m³/day) for ~21.0 °C winter deep cooling.",
      "Use existing industrial outfall diffuser to maintain NCEC ΔT compliance under 3.0 °C.",
    ],
    recommendations_ar: [
      "الاستفادة من البنية البحرية القائمة في ميناء ينبع الصناعي لتسهيل تمديد الأنبوب.",
      "التكامل مع محطة ينبع ٤ بقدرة ٤٥٠ ألف م³/يوم.",
      "استخدام المصب القائم للالتزام بمعايير المركز الوطني للرقابة على الالتزام البيئي.",
    ],
  },
  rabigh: {
    center: [22.8, 39.03],
    dcCoords: [22.825, 39.075],
    roCoords: [22.795, 39.055],
    intakeCoords: [22.74, 38.94],
    zonePolygon: [
      [22.96, 38.76],
      [22.92, 39.02],
      [22.62, 39.04],
      [22.66, 38.74],
    ],
    zoneColor: "#22b0c7",
    zoneLabel: "Hero Reference Site (8.5 km)",
    recommendations_en: [
      "Primary 100 MW reference site: uses only ~15% of Rabigh 3's seawater intake (1.2M m³/day complex).",
      "Deploy 1.8 m HDPE deep intake pipe (~8.5 km) to reach 21.4 °C bathyal water year-round.",
      "Enforce 35.0 °C MPC RO membrane guard with Dec–Mar NASA Ocean Colour Chl-a monitoring.",
    ],
    recommendations_ar: [
      "الموقع المرجعي الرئيسي لـ ١٠٠ ميجاواط: يستخدم ١٥٪ فقط من سحب محطة رابغ ٣.",
      "أنبوب بولي إيثيلين بقطر ١٫٨ م لمسافة ~٨٫٥ كم للوصول لمياه ٢١٫٤ مئوية.",
      "تفعيل الحماية التنبؤية لحد ٣٥ مئوية مع مراقبة الكلوروفيل من ديسمبر إلى مارس.",
    ],
  },
  jeddah: {
    center: [21.49, 39.19],
    dcCoords: [21.52, 39.22],
    roCoords: [21.48, 39.19],
    intakeCoords: [21.42, 39.08],
    zonePolygon: [
      [21.64, 38.90],
      [21.60, 39.16],
      [21.32, 39.18],
      [21.36, 38.88],
    ],
    zoneColor: "#e5a932",
    zoneLabel: "Urban Demand Hub (9.4 km)",
    recommendations_en: [
      "Closest to Jeddah's metro AI inference demand and subsea fiber landing stations.",
      "Requires 1.8 m+ pipe diameter to keep 9.4 km Darcy-Weisbach pumping under 0.6 MW.",
      "Moderate-to-high HAB peak (3.1 mg/m³); keep automated 85% GPU checkpoint reserve enabled.",
    ],
    recommendations_ar: [
      "أقرب موقع لطلب الحوسبة الحضري وكابلات الألياف البحرية في جدة.",
      "يتطلب قطر أنبوب ١٫٨ م فأكثر للحفاظ على طاقة الضخ دون ٠٫٦ ميجاواط.",
      "تفعيل خفض المعالجات التلقائي عند ذروة المد الأحمر.",
    ],
  },
  shuqaiq: {
    center: [17.72, 42.02],
    dcCoords: [17.745, 42.065],
    roCoords: [17.715, 42.04],
    intakeCoords: [17.63, 41.90],
    zonePolygon: [
      [17.88, 41.70],
      [17.84, 41.98],
      [17.54, 42.02],
      [17.58, 41.68],
    ],
    zoneColor: "#e87242",
    zoneLabel: "High Surface Heat & HAB Zone (12.5 km)",
    recommendations_en: [
      "Southern Red Sea sees highest surface feed peaks (34.6 °C); deep intake provides max ΔT benefit.",
      "Longer coastal shelf (~12.5 km) requires 2.0 m HDPE pipe to protect PUE <= 1.10.",
      "Highest HAB risk (3.8 mg/m³); rely on deep 200 m intake + pre-emptive MPC GPU capping.",
    ],
    recommendations_ar: [
      "يسجل جنوب البحر الأحمر أعلى حرارة سطحية (٣٤٫٦ مئوية)، ما يعظم فائدة السحب العميق.",
      "المسافة الأطول (~١٢٫٥ كم) تتطلب أنبوب بقطر ٢٫٠ م للحفاظ على الكفاءة.",
      "أعلى مخاطر مد أحمر؛ يعتمد على السحب العميق والتحكم التنبؤي.",
    ],
  },
};

export default function KsaSatelliteMapInner({
  sites,
  selectedSiteId,
  onSelectSite,
  onOpenInTwin,
  locale,
}: KsaSatelliteMapInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);

  const activeSite =
    sites.find((s) => s.id === selectedSiteId) ?? sites[0]!;
  const activeGeo = SITE_GEO[activeSite.id] ?? SITE_GEO.rabigh!;

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [23.2, 38.8],
      zoom: 6,
      zoomControl: false,
      attributionControl: true,
    });

    // Real Esri World Imagery Satellite Layer (no API key needed)
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics",
        maxZoom: 17,
      }
    ).addTo(map);

    // Subtle Esri place labels overlay
    L.tileLayer(
      "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      {
        opacity: 0.72,
        maxZoom: 17,
      }
    ).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    // Render all 5 KSA Coastal Zones, Intake Pipes, Data Centers, and RO Plants
    sites.forEach((site) => {
      const geo = SITE_GEO[site.id];
      if (!geo) return;

      // Interactive Offshore Cooling & HAB Monitoring Zone Polygon
      const polygon = L.polygon(geo.zonePolygon, {
        color: geo.zoneColor,
        weight: 2,
        fillColor: geo.zoneColor,
        fillOpacity: 0.24,
      }).addTo(map);

      polygon.bindTooltip(
        `<strong>${site.name_en}</strong><br/>${geo.zoneLabel}<br/>RO: ${site.ro_capacity_m3_day.toLocaleString()} m³/d`,
        { sticky: true }
      );
      polygon.on("click", () => {
        onSelectSite(site.id);
        setDrawerOpen(true);
      });

      // Dashed HDPE Deep Intake Pipeline (-200m offshore -> Shore HX/DC)
      L.polyline([geo.intakeCoords, geo.roCoords, geo.dcCoords], {
        color: "#ffffff",
        weight: 2.5,
        dashArray: "6 6",
        opacity: 0.9,
      }).addTo(map);

      // 1. AI Data Center Campus Marker
      const dcMarker = L.circleMarker(geo.dcCoords, {
        radius: 7,
        color: "#ffffff",
        weight: 2,
        fillColor: "#e87242",
        fillOpacity: 1,
      }).addTo(map);
      dcMarker.bindTooltip(`AI Data Center Campus (100 MW) - ${site.name_en}`);
      dcMarker.on("click", () => {
        onSelectSite(site.id);
        setDrawerOpen(true);
      });

      // 2. RO Desalination Plant Marker
      const roMarker = L.circleMarker(geo.roCoords, {
        radius: 6.5,
        color: "#ffffff",
        weight: 2,
        fillColor: "#22b0c7",
        fillOpacity: 1,
      }).addTo(map);
      roMarker.bindTooltip(`RO Plant: ${site.ro_plant_name}`);
      roMarker.on("click", () => {
        onSelectSite(site.id);
        setDrawerOpen(true);
      });

      // 3. -200m Deep Intake Head Marker
      const intakeMarker = L.circleMarker(geo.intakeCoords, {
        radius: 5.5,
        color: "#22b0c7",
        weight: 2,
        fillColor: "#07131b",
        fillOpacity: 1,
      }).addTo(map);
      intakeMarker.bindTooltip(
        `-200 m Deep Intake (${site.deep_temp_summer_c} °C, ${site.distance_to_200m_km} km)`
      );
      intakeMarker.on("click", () => {
        onSelectSite(site.id);
        setDrawerOpen(true);
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly smoothly to selected KSA city when selection changes
  useEffect(() => {
    const map = mapRef.current;
    const geo = SITE_GEO[selectedSiteId];
    if (!map || !geo) return;
    map.flyTo(geo.center, 9, { duration: 1.1 });
  }, [selectedSiteId]);

  return (
    <div className="space-y-4">
      {/* Quick KSA City Selector Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {sites.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onSelectSite(s.id);
                setDrawerOpen(true);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                s.id === selectedSiteId
                  ? "bg-[var(--ocean-deep)] text-white shadow-sm"
                  : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--hairline)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {locale === "ar" ? s.name_ar : s.name_en}
            </button>
          ))}
        </div>

        {/* Map Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e87242] inline-block" />
            {locale === "ar" ? "مركز البيانات (١٠٠ ميجاواط)" : "AI Data Center (100 MW)"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22b0c7] inline-block" />
            {locale === "ar" ? "محطة التحلية RO" : "RO Desalination Plant"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#07131b] border border-[#22b0c7] inline-block" />
            {locale === "ar" ? "نقطة السحب العميق -٢٠٠ م" : "-200 m Deep Intake"}
          </span>
        </div>
      </div>

      {/* Full-Bleed Interactive KSA Satellite Map + Slide-Out Glass Drawer */}
      <div className="relative h-[640px] w-full rounded-2xl overflow-hidden border border-[var(--hairline)] shadow-lg">
        <div ref={mapContainerRef} className="h-full w-full z-0" />

        {/* Frosted Slide-Out Site Inspector Drawer (Left / RTL Right) */}
        {drawerOpen && (
          <aside className="absolute top-4 bottom-4 left-4 rtl:left-auto rtl:right-4 z-[400] w-[340px] sm:w-[375px] rounded-2xl bg-[#071622]/90 backdrop-blur-xl text-white border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="p-5 border-b border-white/10 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#7ee3f2]">
                  <Navigation className="w-3 h-3" />
                  <span>{activeGeo.zoneLabel}</span>
                </div>
                <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
                  {locale === "ar" ? activeSite.name_ar : activeSite.name_en}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {activeSite.ro_plant_name} · {activeSite.partner_ecosystem}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close site drawer"
                className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="px-5 pt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white text-[#071622] px-3 py-2 text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {locale === "ar" ? "تصدير تقرير الموقع" : "Export Site Report"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenInTwin(activeSite.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b5e78] text-white px-3 py-2 text-xs font-semibold hover:bg-[#0e7494] transition-colors cursor-pointer"
              >
                <span>
                  {locale === "ar" ? "فتح في التوأم" : "Simulate in Twin"}
                </span>
              </button>
            </div>

            {/* Scrollable Telemetry & Recommendations */}
            <div className="p-5 space-y-4 overflow-y-auto text-xs">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-slate-200">
                  <MapPin className="w-4 h-4 text-[#7ee3f2] shrink-0" />
                  <span>
                    Centered at{" "}
                    <strong className="text-white">
                      {activeGeo.center[0].toFixed(3)}° N,{" "}
                      {activeGeo.center[1].toFixed(3)}° E
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-200">
                  <Waves className="w-4 h-4 text-[#7ee3f2] shrink-0" />
                  <span>
                    Deep intake:{" "}
                    <strong className="text-white">
                      {activeSite.distance_to_200m_km} km
                    </strong>{" "}
                    to -200 m ({activeSite.deep_temp_winter_c} to{" "}
                    {activeSite.deep_temp_summer_c} °C)
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-200">
                  <Cpu className="w-4 h-4 text-[#e87242] shrink-0" />
                  <span>
                    AI Data Center:{" "}
                    <strong className="text-white">100 MW Campus</strong>{" "}
                    (Direct-to-chip 32 °C loop)
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-200">
                  <Droplets className="w-4 h-4 text-[#32c487] shrink-0" />
                  <span>
                    RO Capacity:{" "}
                    <strong className="text-white">
                      {activeSite.ro_capacity_m3_day.toLocaleString()} m³/day
                    </strong>{" "}
                    ({(activeSite.ro_recovery_ratio * 100).toFixed(0)}% recovery)
                  </span>
                </div>
              </div>

              {/* Site Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[11px] text-slate-400">Surface Peak</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#e87242] tabular-nums">
                    {activeSite.surface_temp_peak_c} °C
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[11px] text-slate-400">HAB Chl-a Peak</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#e5a932] tabular-nums">
                    {activeSite.hab_peak_chl_a_mg_m3} mg/m³
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[11px] text-slate-400">HDPE Diameter</div>
                  <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
                    {activeSite.recommended_pipe_diameter_m} m
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[11px] text-slate-400">NCEC ΔT Cap</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#32c487] tabular-nums">
                    +{activeSite.ncec_delta_t_limit_c} °C
                  </div>
                </div>
              </div>

              {/* Engineering Recommendations */}
              <div className="pt-2 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white mb-2">
                  {locale === "ar"
                    ? "التوصيات الهندسية للموقع"
                    : "Engineering Recommendations"}
                </h3>
                <ul className="space-y-2 text-slate-200 leading-relaxed list-disc pl-4 rtl:pr-4 rtl:pl-0">
                  {(locale === "ar"
                    ? activeGeo.recommendations_ar
                    : activeGeo.recommendations_en
                  ).map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        )}

        {/* Reopen Drawer Button if closed */}
        {!drawerOpen && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="absolute top-4 left-4 rtl:left-auto rtl:right-4 z-[400] rounded-full bg-[#071622]/90 text-white px-4 py-2 text-xs font-semibold shadow-lg border border-white/15 hover:bg-[#0b5e78] transition-colors cursor-pointer"
          >
            {locale === "ar"
              ? `فتح تفاصيل ${activeSite.name_ar}`
              : `Inspect ${activeSite.name_en}`}
          </button>
        )}
      </div>
    </div>
  );
}
