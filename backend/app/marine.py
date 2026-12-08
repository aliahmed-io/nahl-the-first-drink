"""Live Red Sea marine telemetry client (Open-Meteo Marine API) with offline fallback."""

from __future__ import annotations

import httpx
from pydantic import BaseModel

SITE_COORDS: dict[str, tuple[float, float]] = {
    "rabigh": (22.80, 39.03),
    "neom_oxagon": (28.05, 34.82),
    "yanbu": (24.09, 38.06),
    "jeddah": (21.49, 39.19),
    "shuqaiq": (17.72, 42.02),
}


class MarineTelemetry(BaseModel):
    """Live or cached surface marine observation for a Red Sea site."""

    site_id: str
    latitude: float
    longitude: float
    sea_surface_temp_c: float
    wave_height_m: float
    source: str
    is_live: bool


def fetch_red_sea_marine(site_id: str, fallback_sst_c: float) -> MarineTelemetry:
    """Fetch live Red Sea SST & wave height from Open-Meteo Marine API."""
    lat, lon = SITE_COORDS.get(site_id, (22.80, 39.03))
    url = (
        "https://marine-api.open-meteo.com/v1/marine"
        f"?latitude={lat}&longitude={lon}"
        "&current=sea_surface_temperature,wave_height"
    )
    try:
        with httpx.Client(timeout=1.5) as client:
            resp = client.get(url)
            if resp.status_code == 200:
                payload = resp.json()
                current = payload.get("current", {})
                sst = current.get("sea_surface_temperature")
                wave = current.get("wave_height")
                if isinstance(sst, (int, float)):
                    return MarineTelemetry(
                        site_id=site_id,
                        latitude=lat,
                        longitude=lon,
                        sea_surface_temp_c=round(float(sst), 2),
                        wave_height_m=round(float(wave), 2) if isinstance(wave, (int, float)) else 0.4,
                        source="Open-Meteo Marine API (Live Red Sea)",
                        is_live=True,
                    )
    except Exception:
        pass

    return MarineTelemetry(
        site_id=site_id,
        latitude=lat,
        longitude=lon,
        sea_surface_temp_c=round(fallback_sst_c, 2),
        wave_height_m=0.45,
        source="Red Sea Climatology Cache (Offline Fallback)",
        is_live=False,
    )
