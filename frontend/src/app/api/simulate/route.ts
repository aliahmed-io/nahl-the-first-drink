import { NextResponse } from "next/server";
import { runFallbackSimulation } from "@/lib/physics-fallback";
import type { SimulationRequest } from "@/lib/types";

const BACKEND_URL = process.env.NAHL_BACKEND_URL ?? "http://127.0.0.1:8000";

export async function POST(request: Request): Promise<NextResponse> {
  let body: SimulationRequest;
  try {
    body = (await request.json()) as SimulationRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${BACKEND_URL}/api/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data: unknown = await res.json();
      return NextResponse.json(data, {
        headers: { "X-NAHL-Engine": "fastapi-python" },
      });
    }
  } catch {
    // FastAPI offline — serve deterministic TypeScript physics fallback
  }

  const fallback = runFallbackSimulation(body);
  return NextResponse.json(fallback, {
    headers: { "X-NAHL-Engine": "ts-physics-fallback" },
  });
}
