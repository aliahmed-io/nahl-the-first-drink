import React, { Suspense } from "react";
import { NahlConsole, type ActiveTab } from "@/components/NahlConsole";
import {
  AUDIT_LEDGER_DATA,
  runFallbackSimulation,
  SITES_DATA,
} from "@/lib/physics-fallback";

const VALID_TABS: ActiveTab[] = [
  "twin",
  "map",
  "sites",
  "hab",
  "vision",
  "audit",
];

async function TwinContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const tabParam = params.tab as ActiveTab | undefined;
  const initialTab: ActiveTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "twin";

  const initialSimulation = runFallbackSimulation({
    site_id: "rabigh",
    scenario: "normal",
    ambient_season: "summer",
  });

  return (
    <NahlConsole
      initialSimulation={initialSimulation}
      sites={SITES_DATA}
      auditLedger={AUDIT_LEDGER_DATA}
      initialTab={initialTab}
    />
  );
}

export default function TwinPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--ink-secondary)]">
          Loading NAHL Digital Twin...
        </div>
      }
    >
      <TwinContent searchParams={searchParams} />
    </Suspense>
  );
}
