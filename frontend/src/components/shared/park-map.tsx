"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { cn } from "@/lib/utils";

/**
 * Interactive location map (MapLibre + OpenStreetMap raster tiles, no API key).
 * Uses a muted raster style so it sits quietly within the institutional palette.
 */
export function ParkMap({ lat, lng, label, className }: { lat: number; lng: number; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    (async () => {
      try {
        const maplibre = await import("maplibre-gl");
        if (cancelled || !ref.current) return;
        maplibre.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
        const m = new maplibre.Map({
          container: ref.current,
          center: [lng, lat],
          zoom: 11,
          cooperativeGestures: true,
          attributionControl: { compact: true },
          style: {
            version: 8,
            sources: {
              osm: {
                type: "raster",
                tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
                tileSize: 256,
                attribution: "© OpenStreetMap contributors",
              },
            },
            layers: [
              {
                id: "osm",
                type: "raster",
                source: "osm",
                paint: { "raster-saturation": -0.85, "raster-contrast": -0.05, "raster-brightness-min": 0.05 },
              },
            ],
          },
        });
        map = m;
        m.on("error", (e) => console.error("[park-map] map error", e.error?.message ?? e));
        m.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

        const el = document.createElement("div");
        el.setAttribute("aria-label", label);
        el.className = "gg-marker";
        new maplibre.Marker({ element: el }).setLngLat([lng, lat]).setPopup(new maplibre.Popup({ offset: 18, closeButton: false }).setText(label)).addTo(m);
      } catch (err) {
        console.error("[park-map]", err);
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, label]);

  return (
    <div className={cn("relative bg-[#e6e4df]", className)}>
      {/* Sized with width/height, not inset: maplibre-gl.css forces position: relative on the map container. */}
      <div ref={ref} className="h-full w-full" role="region" aria-label={label} />
      {failed && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-[14px] text-muted">
          <a className="link-draw text-primary" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12/${lat}/${lng}`} target="_blank" rel="noreferrer">
            Open map in OpenStreetMap →
          </a>
        </div>
      )}
    </div>
  );
}
