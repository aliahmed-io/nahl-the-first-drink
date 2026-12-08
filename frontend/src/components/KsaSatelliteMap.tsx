"use client";

import dynamic from "next/dynamic";
import React from "react";
import type { Locale, SiteProfile } from "@/lib/types";

const KsaSatelliteMapInner = dynamic(() => import("./KsaSatelliteMapInner"), {
  ssr: false,
  loading: () => (
    <div className="smooth-card h-[640px] flex items-center justify-center text-sm text-[var(--ink-secondary)]">
      Loading Saudi Arabia Red Sea satellite imagery...
    </div>
  ),
});

interface KsaSatelliteMapProps {
  sites: SiteProfile[];
  selectedSiteId: string;
  onSelectSite: (siteId: string) => void;
  onOpenInTwin: (siteId: string) => void;
  locale: Locale;
}

export function KsaSatelliteMap(props: KsaSatelliteMapProps) {
  return <KsaSatelliteMapInner {...props} />;
}
