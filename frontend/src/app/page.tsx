import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Droplets,
  FileText,
  Gauge,
  Globe2,
  Layers,
  ShieldCheck,
  Waves,
} from "lucide-react";

export default function LandingPage() {
  const impactStats = [
    {
      value: "1.05",
      label: "Target Facility PUE",
      detail: "Down from 1.50 Gulf chiller baseline with zero chillers or cooling towers.",
    },
    {
      value: "350 GWh",
      label: "Electricity Saved / Year",
      detail: "Freed clean grid capacity per 100 MW AI campus along the Red Sea.",
    },
    {
      value: "736,000 m³",
      label: "Water Not Evaporated / Year",
      detail: "Zero evaporative loss (0.00 L/kWh WUE vs 0.84 L/kWh industry average).",
    },
    {
      value: "250,000",
      label: "People Supplied Daily",
      detail: "90,000 m³/day of drinking water produced from the same cooling stream.",
    },
  ];

  const flowSteps = [
    {
      step: "01",
      title: "Deep Red Sea Intake",
      metric: "~21 °C below 200 m",
      desc: "Year-round bathyal seawater drawn through offshore HDPE intake pipes.",
      icon: <Waves className="w-5 h-5" />,
    },
    {
      step: "02",
      title: "Titanium Heat Exchangers",
      metric: "Grade-2 Isolation",
      desc: "Onshore titanium plates transfer chip heat. Seawater never touches servers.",
      icon: <Layers className="w-5 h-5" />,
    },
    {
      step: "03",
      title: "Direct-to-Chip AI Hall",
      metric: "32 °C Liquid Supply",
      desc: "Captures 85% of 100 MW IT load cleanly without electric chillers.",
      icon: <Cpu className="w-5 h-5" />,
    },
    {
      step: "04",
      title: "RO Desalination Feed",
      metric: "~29 °C (35 °C Hard Cap)",
      desc: "SciPy 6-hour MPC co-pilot guarantees RO membranes never overheat.",
      icon: <Gauge className="w-5 h-5" />,
    },
    {
      step: "05",
      title: "Drinking Water & Outfall",
      metric: "40% Potable Recovery",
      desc: "90,000 m³/day enters the city grid; brine uses the plant's existing outfall.",
      icon: <Droplets className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Clean Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1280px] px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-[var(--ocean-deep)] px-3 py-1 text-sm font-semibold text-white">
              نَهَل
            </span>
            <span className="text-base font-bold tracking-tight">
              NAHL: The First Drink
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-secondary)]">
            <Link href="/twin" className="hover:text-[var(--ink-primary)] transition-colors">
              Live Digital Twin
            </Link>
            <Link href="/twin?tab=map" className="hover:text-[var(--ink-primary)] transition-colors">
              KSA Satellite Map
            </Link>
            <Link href="/twin?tab=vision" className="hover:text-[var(--ink-primary)] transition-colors">
              Vision 2030 & ROI
            </Link>
            <Link href="/report" className="hover:text-[var(--ink-primary)] transition-colors">
              Technical Report
            </Link>
          </nav>

          <Link
            href="/twin"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ocean-deep)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
          >
            <span>Open Control Room</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6">
        {/* Hero Section */}
        <section className="py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--ocean-tint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ocean-deep)]">
              <span>Saudi Arabia Vision 2030 · Red Sea AI Infrastructure</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.12] text-[var(--ink-primary)]">
              The chips take the first drink. Then the people.
            </h1>

            <p className="text-base md:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
              NAHL co-locates AI data centers next to Saudi Arabia&apos;s Red Sea reverse
              osmosis desalination plants. One stream of 21 °C deep seawater cools
              100 MW of direct-to-chip servers first, then flows straight into the
              RO plant to produce drinking water for 250,000 people under a hard
              35.0 °C AI co-pilot guard.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/twin"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ocean-deep)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
              >
                <span>Launch Live Digital Twin</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/twin?tab=map"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--ocean-tint)] transition-colors"
              >
                <Globe2 className="w-4 h-4 text-[var(--ocean-deep)]" />
                <span>Explore KSA Satellite Map</span>
              </Link>
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[var(--ocean-deep)] hover:bg-[var(--ocean-tint)] transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Read Technical Report</span>
              </Link>
            </div>
          </div>

          {/* Right Visual Telemetry Card */}
          <div className="lg:col-span-5">
            <div className="smooth-card p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--hairline)]">
                <div>
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">
                    Reference Campus
                  </div>
                  <div className="text-lg font-bold text-[var(--ink-primary)]">
                    Rabigh 3 / 4 · 100 MW AI Hall
                  </div>
                </div>
                <span className="rounded-full bg-[var(--safe-tint)] px-3 py-1 text-xs font-semibold text-[var(--safe-green)]">
                  0 Violations
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 tabular-nums">
                <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
                  <div className="text-xs text-[var(--ink-secondary)]">Deep Intake (-200 m)</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--ocean-deep)]">21.4 °C</div>
                  <div className="text-xs text-[var(--ink-secondary)] mt-0.5">2.60 m³/s flow</div>
                </div>
                <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
                  <div className="text-xs text-[var(--ink-secondary)]">RO Feed Guard</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--safe-green)]">29.5 °C</div>
                  <div className="text-xs text-[var(--ink-secondary)] mt-0.5">Hard cap 35.0 °C</div>
                </div>
                <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
                  <div className="text-xs text-[var(--ink-secondary)]">Facility PUE</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--ink-primary)]">1.051</div>
                  <div className="text-xs text-[var(--ink-secondary)] mt-0.5">vs 1.50 baseline</div>
                </div>
                <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
                  <div className="text-xs text-[var(--ink-secondary)]">Potable Output</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--ocean-deep)]">90k m³/d</div>
                  <div className="text-xs text-[var(--ink-secondary)] mt-0.5">~250,000 citizens</div>
                </div>
              </div>

              <div className="rounded-xl bg-[var(--ocean-tint)] p-3.5 flex items-center gap-3 text-xs text-[var(--ocean-deep)]">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>
                  Backed by a live 6-hour SciPy SLSQP MPC optimizer and Open-Meteo Red Sea marine telemetry.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Impact Metrics */}
        <section className="py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {impactStats.map((stat) => (
            <div key={stat.label} className="smooth-card p-6">
              <div className="text-3xl font-bold tracking-tight text-[var(--ocean-deep)] tabular-nums">
                {stat.value}
              </div>
              <div className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                {stat.label}
              </div>
              <p className="mt-1.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
                {stat.detail}
              </p>
            </div>
          ))}
        </section>

        {/* 5-Step System Flow */}
        <section className="py-14">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
              How one stream of seawater does two jobs
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Instead of evaporating scarce desalinated water in cooling towers, NAHL borrows the cold thermal capacity of seawater already headed into Red Sea RO plants.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {flowSteps.map((s) => (
              <div key={s.step} className="smooth-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                      Step {s.step}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-[var(--ocean-tint)] text-[var(--ocean-deep)] flex items-center justify-center">
                      {s.icon}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                    {s.title}
                  </h3>
                  <div className="mt-1 text-xs font-semibold text-[var(--ocean-deep)]">
                    {s.metric}
                  </div>
                </div>
                <p className="mt-3 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Modules Showcase */}
        <section className="py-12 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/twin" className="smooth-card smooth-card-interactive p-6 block">
              <h3 className="text-base font-bold text-[var(--ink-primary)]">
                Interactive 24h Digital Twin
              </h3>
              <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
                Inject Heatwaves, Dec-Mar Algal Blooms, or an unplanned RO Plant Trip and watch the SciPy MPC solver protect RO membranes while an uncontrolled baseline fails.
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ocean-deep)]">
                <span>Open Live Twin</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link href="/twin?tab=map" className="smooth-card smooth-card-interactive p-6 block">
              <h3 className="text-base font-bold text-[var(--ink-primary)]">
                KSA Red Sea Satellite Map
              </h3>
              <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
                Explore real satellite imagery across Rabigh 3/4, NEOM (Oxagon), Yanbu, Jeddah, and Shuqaiq 3 with offshore cooling zones, deep intake pipelines, and slide-out site reports.
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ocean-deep)]">
                <span>Explore Satellite Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link href="/report" className="smooth-card smooth-card-interactive p-6 block">
              <h3 className="text-base font-bold text-[var(--ink-primary)]">
                Updated Technical Report
              </h3>
              <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
                Read the full competition engineering documentation with physics equations, SciPy MPC formulation, Vision 2030 national ceiling, risk matrix, and sourced citations.
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ocean-deep)]">
                <span>Read Documentation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-[var(--ink-secondary)]">
          <div>
            <span className="font-semibold text-[var(--ink-primary)]">
              Team NAHL (نَهَل)
            </span>{" "}
            · Red Sea AI Cooling &amp; Desalination Digital Twin
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span>Mohammed Guail (S24108974)</span>
            <span>Rami Alazar (S24109422)</span>
            <span>Rawad Osabi (S24109230)</span>
            <span>Abdulrahman Al Shalhoub (S24109270)</span>
            <span>Ali Ahmed (S24109004)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
