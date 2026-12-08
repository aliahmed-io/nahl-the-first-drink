"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { AUDIT_LEDGER_DATA, SITES_DATA } from "@/lib/physics-fallback";

const SECTIONS = [
  { id: "executive-summary", label: "1. Executive Summary" },
  { id: "why-saudi", label: "2. Challenge & Saudi Context" },
  { id: "nahl-concept", label: "3. System Architecture" },
  { id: "what-is-new", label: "4. What Is New" },
  { id: "reference-design", label: "5. 100 MW Rabigh Design" },
  { id: "ai-copilot", label: "6. AI MPC Co-Pilot" },
  { id: "site-ranking", label: "7. KSA Red Sea Sites" },
  { id: "vision-2030", label: "8. Vision 2030 & Business Model" },
  { id: "risks", label: "9. Risks & Mitigations" },
  { id: "sources", label: "10. Evidence Ledger & Sources" },
];

export default function TechnicalReportPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Top Documentation Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1320px] px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <div className="h-4 w-px bg-[var(--hairline)]" />
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[var(--ocean-deep)] px-2 py-0.5 text-xs font-semibold text-white">
                نَهَل
              </span>
              <span className="text-sm font-bold">
                NAHL Technical Documentation & Competition Report
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/twin"
              className="rounded-full border border-[var(--hairline)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--ocean-tint)] transition-colors"
            >
              Open Live Twin
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ocean-deep)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1320px] px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sticky Left Sidebar Table of Contents (SustainDC Documentation Pattern) */}
        <aside className="hidden lg:block lg:col-span-3">
          <nav
            aria-label="Report table of contents"
            className="sticky top-24 smooth-card p-5 space-y-1"
          >
            <div className="text-xs font-semibold text-[var(--ink-secondary)] pb-2 mb-2 border-b border-[var(--hairline)]">
              Report Contents
            </div>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block rounded-lg px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--ocean-tint)] hover:text-[var(--ocean-deep)] transition-colors"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Documentation Content */}
        <article className="lg:col-span-9 space-y-10 max-w-4xl">
          {/* Document Title Banner */}
          <div className="smooth-card p-8 space-y-4">
            <div className="inline-flex items-center rounded-full bg-[var(--ocean-tint)] px-3 py-1 text-xs font-semibold text-[var(--ocean-deep)]">
              Competition Report · Updated with Live Digital Twin & SciPy MPC Verification
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink-primary)]">
              NAHL (نَهَل): The First Drink
            </h1>
            <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
              Cooling AI data centers with Red Sea deep seawater (~21 °C below 200 m)
              that then flows directly into Saudi Arabia&apos;s reverse osmosis (RO)
              desalination plants to become drinking water, governed by a 6-hour
              receding-horizon SciPy SLSQP Model-Predictive Control co-pilot.
            </p>
            <div className="pt-3 border-t border-[var(--hairline)] flex flex-wrap gap-2 text-xs text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--ink-primary)] mr-1">
                Team NAHL:
              </span>
              {[
                "Mohammed Guail (S24108974)",
                "Rami Alazar (S24109422)",
                "Rawad Osabi (S24109230)",
                "Abdulrahman Al Shalhoub (S24109270)",
                "Ali Ahmed (S24109004)",
              ].map((member) => (
                <span
                  key={member}
                  className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-medium text-[var(--ink-primary)]"
                >
                  {member}
                </span>
              ))}
            </div>
          </div>

          {/* 1. Executive Summary */}
          <section id="executive-summary" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              1. Executive Summary
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              AI data centers reject large continuous thermal loads. In Saudi Arabia,
              conventional cooling relies on electric chillers and evaporative cooling
              towers that consume scarce electricity and desalinated freshwater. NAHL
              co-locates AI campuses adjacent to Red Sea RO desalination plants so one
              stream of deep seawater performs two jobs: cooling AI chips first, then
              becoming municipal drinking water.
            </p>
            <ul className="space-y-2 text-sm text-[var(--ink-primary)] list-disc pl-5">
              <li>
                <strong>No chillers and no cooling towers:</strong> Modeled facility
                PUE of 1.05 to 1.10 against a 1.50 Gulf baseline, verified with
                Darcy-Weisbach intake pipe head-loss modeling.
              </li>
              <li>
                <strong>350+ GWh/yr electricity saved</strong> and{" "}
                <strong>736,000 m³/yr of fresh water not evaporated</strong> per 100 MW
                reference campus.
              </li>
              <li>
                <strong>90,000 m³/day of drinking water</strong> produced from the same
                seawater flow (enough for roughly 250,000 people at 360 L/person/day).
              </li>
              <li>
                <strong>Verified AI Co-Pilot:</strong> Real 6-hour receding-horizon
                SciPy SLSQP optimizer enforcing a hard 35.0 °C RO feed-water cap with
                zero violations across nominal, heatwave, algal bloom, and RO plant trip
                fault scenarios.
              </li>
            </ul>
          </section>

          {/* 2. Why Saudi Arabia */}
          <section id="why-saudi" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              2. The Challenge and Why Saudi Arabia
            </h2>
            <ol className="space-y-3 text-sm text-[var(--ink-secondary)] list-decimal pl-5 leading-relaxed">
              <li>
                <strong className="text-[var(--ink-primary)]">
                  National AI compute growth:
                </strong>{" "}
                Saudi Arabia targets up to 1.5 GW of data-center capacity by 2030 (US
                Trade.gov), led by initiatives including HUMAIN, DataVolt, and Oxagon.
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">
                  Desalination centrality:
                </strong>{" "}
                Water consumption averages 360 L/person/day, and 14 of 17 major Saudi
                desalination plants studied draw from the Red Sea (Open Chemistry, 2022).
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">
                  Year-round 21 °C bathyal thermal sink:
                </strong>{" "}
                While Red Sea surface feed water reaches up to 34.6 °C (Qunfudah, 2019),
                deep water below ~200 m stays near 21 °C year-round (EGUsphere, 2026),
                making it ideal for modern 32 °C direct-to-chip liquid cooling.
              </li>
            </ol>
          </section>

          {/* 3. System Architecture */}
          <section id="nahl-concept" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              3. System Architecture and Physics
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Seawater never contacts IT hardware. An onshore Grade-2 titanium plate heat
              exchanger separates the closed dielectric/water-glycol server cooling loop
              from the Red Sea stream.
            </p>
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--hairline)] p-4 font-mono text-xs text-[var(--ink-primary)] space-y-2 overflow-x-auto">
              <div>
                Mass Flow: m_dot = (0.85 * P_IT) / (c_p * delta_T) = 85 MW / (3993 J/kg*K * 8 K) =&gt; ~2.59 m³/s (224,000 m³/day)
              </div>
              <div>
                Darcy-Weisbach Head Loss: h_f = f * (L / D) * (v² / 2g), with f = 0.015 (HDPE), static + HX head = 12.5 m
              </div>
              <div>
                Facility PUE: (P_IT * 1.045 + P_pump + P_dry_trim) / P_IT =&gt; 1.051 nominal at Rabigh (8.5 km, 1.8 m HDPE)
              </div>
            </div>
          </section>

          {/* 4. What Is New */}
          <section id="what-is-new" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              4. What Is New Compared to Prior Approaches
            </h2>
            <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)] list-disc pl-5 leading-relaxed">
              <li>
                <strong className="text-[var(--ink-primary)]">
                  Cooling and potable water in one stream:
                </strong>{" "}
                Unlike classic once-through seawater cooling (Google Hamina) that rejects
                warm water back to sea, NAHL routes warmed water into standard RO plants
                that require electrical pressure rather than thermal heat.
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">
                  Right-sized cold sink for the Red Sea:
                </strong>{" "}
                Classic SWAC requires ~5 °C deep ocean water, which the Red Sea lacks.
                Direct-to-chip AI racks run at 32 °C supply, turning 21 °C Red Sea deep
                water into a year-round asset.
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">
                  Plant-first AI protection:
                </strong>{" "}
                Control decisions are governed by RO membrane constraints (hard 35.0 °C
                cap) and satellite algal-bloom risk, not only server rack temperatures.
              </li>
            </ul>
          </section>

          {/* 5. 100 MW Rabigh Reference Design */}
          <section id="reference-design" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              5. Reference Design: 100 MW Campus at Rabigh 3 / 4
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Rabigh 3 and Rabigh 4 each produce 600,000 m³/day of desalinated water
              (1,200,000 m³/day combined). A 100 MW AI campus requires ~224,000 m³/day of
              deep seawater, representing only ~15% of Rabigh 3&apos;s intake volume.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 tabular-nums">
              {[
                ["IT Load", "100 MW (85 MW liquid)"],
                ["Seawater Warming", "+8 K (21 -> 29 °C)"],
                ["Required Flow", "2.59 m³/s (224k m³/d)"],
                ["Pumping Power", "0.49 MW (8.5 km, 1.8 m)"],
                ["Modeled PUE", "1.051 (vs 1.50 Gulf)"],
                ["Drinking Output", "~90,000 m³/d (~250k ppl)"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-[var(--bg-canvas)] p-3.5 border border-[var(--hairline)]">
                  <div className="text-xs text-[var(--ink-secondary)]">{k}</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">{v}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. AI MPC Co-Pilot */}
          <section id="ai-copilot" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              6. AI Model-Predictive Control (MPC) Co-Pilot
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Implemented in Python (`backend/app/mpc.py`) using{" "}
              <code>scipy.optimize.minimize(..., method=&quot;SLSQP&quot;)</code> over a
              6-hour receding lookahead horizon. At each hourly timestep, the solver
              optimizes cold-water bypass blending ratio and GPU checkpoint power fraction
              subject to strict RO thermal and HAB pretreatment inequality constraints.
            </p>
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--hairline)] p-4 font-mono text-xs text-[var(--ink-primary)] space-y-1.5 overflow-x-auto">
              <div>min J = sum(k=0..5) [ 140*(1 - g_k)² + 10*b_k² + 12*(g_k - g_(k-1))² ]</div>
              <div>subject to: T_feed(t+k) &lt;= 34.6 °C (0.4 °C guard below 35.0 °C hard cap)</div>
              <div>            g_k &lt;= 0.85 whenever satellite Chl-a risk &gt;= 0.65 (HAB guard)</div>
              <div>            RO trip fail-safe: g_k = 0.70 + bypass via existing NCEC outfall</div>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              Live marine telemetry is fetched from the Open-Meteo Marine API at each
              site&apos;s exact Red Sea coordinates (`GET /api/marine/{'{site_id}'}`), with
              an automatic climatology cache fallback for offline resilience.
            </p>
          </section>

          {/* 7. KSA Site Comparison */}
          <section id="site-ranking" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              7. Candidate Saudi Red Sea Sites
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
                    <th className="py-2.5 px-3 font-medium">Site</th>
                    <th className="py-2.5 px-3 font-medium">RO Capacity</th>
                    <th className="py-2.5 px-3 font-medium">-200 m Distance</th>
                    <th className="py-2.5 px-3 font-medium">Deep Temp</th>
                    <th className="py-2.5 px-3 font-medium">HAB Chl-a Peak</th>
                    <th className="py-2.5 px-3 font-medium">Partners</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)] tabular-nums">
                  {SITES_DATA.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 px-3 font-semibold">{s.name_en}</td>
                      <td className="py-2.5 px-3">{s.ro_capacity_m3_day.toLocaleString()} m³/d</td>
                      <td className="py-2.5 px-3">{s.distance_to_200m_km} km</td>
                      <td className="py-2.5 px-3">{s.deep_temp_winter_c}-{s.deep_temp_summer_c} °C</td>
                      <td className="py-2.5 px-3">{s.hab_peak_chl_a_mg_m3} mg/m³</td>
                      <td className="py-2.5 px-3 text-[var(--ink-secondary)]">{s.partner_ecosystem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 8. Vision 2030 & Business Model */}
          <section id="vision-2030" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              8. Vision 2030 National Potential & Business Model
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Across 20 million m³/day of national desalination capacity (theoretical
              upper bound), NAHL represents up to ~19 GW of heat rejection potential. At
              the Kingdom&apos;s 1.5 GW 2030 data-center target, NAHL saves over 5.2 TWh/yr
              of electricity and prevents over 11 million m³/yr of freshwater evaporation.
            </p>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              <strong>Cooling-as-a-Service Co-Location:</strong> The data-center operator
              (HUMAIN / DataVolt) funds the onshore titanium HX and intake tie-in and pays
              a per-MWth cooling fee; the desalination partner (ACWA Power / SWPC / ENOWA)
              receives pre-warmed, lower-viscosity RO feed water plus free AI HAB and
              thermal protection.
            </p>
          </section>

          {/* 9. Risks & Mitigations */}
          <section id="risks" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              9. Risks and Engineering Mitigations
            </h2>
            <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)] list-disc pl-5 leading-relaxed">
              <li>
                <strong className="text-[var(--ink-primary)]">RO membrane thermal damage:</strong>{" "}
                40 °C for 7 days permanently raises RO energy use by +7.5% (Membranes,
                2022). Mitigated by the hard 35.0 °C SciPy MPC guard and cold-water blending.
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">Seasonal algal blooms (Dec-Mar):</strong>{" "}
                Mitigated by deep 200 m intake (below photic bloom zone) and satellite
                Chlorophyll-a forecasting triggering 85% GPU checkpoint caps.
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">Unplanned RO plant shutdown:</strong>{" "}
                Mitigated by automatic 70% GPU checkpoint throttling and NCEC-compliant
                diversion through the plant&apos;s existing outfall diffuser.
              </li>
            </ul>
          </section>

          {/* 10. Evidence Ledger & Sources */}
          <section id="sources" className="smooth-card p-7 space-y-4 scroll-mt-24">
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              10. Evidence Ledger and Published Sources
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
                    <th className="py-2.5 px-3 font-medium">Metric</th>
                    <th className="py-2.5 px-3 font-medium">Value</th>
                    <th className="py-2.5 px-3 font-medium">Type</th>
                    <th className="py-2.5 px-3 font-medium">Source / Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {AUDIT_LEDGER_DATA.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 px-3 font-medium">{row.metric_en}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ocean-deep)]">{row.value}</td>
                      <td className="py-2.5 px-3">{row.evidence_type}</td>
                      <td className="py-2.5 px-3 text-[var(--ink-secondary)]">{row.basis}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
