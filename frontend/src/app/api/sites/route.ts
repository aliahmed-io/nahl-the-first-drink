import { NextResponse } from "next/server";
import { AUDIT_LEDGER_DATA, SITES_DATA } from "@/lib/physics-fallback";

const BACKEND_URL = process.env.NAHL_BACKEND_URL ?? "http://127.0.0.1:8000";

export async function GET(): Promise<NextResponse> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const [sitesRes, auditRes] = await Promise.all([
      fetch(`${BACKEND_URL}/api/sites`, { signal: controller.signal, cache: "no-store" }),
      fetch(`${BACKEND_URL}/api/audit`, { signal: controller.signal, cache: "no-store" }),
    ]);
    clearTimeout(timeoutId);

    if (sitesRes.ok && auditRes.ok) {
      const sites: unknown = await sitesRes.json();
      const audit: unknown = await auditRes.json();
      return NextResponse.json({ sites, audit, source: "fastapi-python" });
    }
  } catch {
    // FastAPI offline — return local verified site & audit data
  }

  return NextResponse.json({
    sites: SITES_DATA,
    audit: AUDIT_LEDGER_DATA,
    source: "ts-fallback",
  });
}
