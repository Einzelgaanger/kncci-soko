"use client";

import { useEffect, useState } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import type { Feature, GeoJsonObject } from "geojson";
import type { Layer, Path, PathOptions } from "leaflet";
import { useRouter } from "next/navigation";
import "leaflet/dist/leaflet.css";
import type { MapMode, MapPoint } from "./kenya-map";
import { bandFill, RISK_LABELS } from "@/lib/risk";

function match(name: string, points: MapPoint[]) {
  const key = name.trim().toLowerCase();
  return points.find((point) => point.id === key || point.name.toLowerCase() === key);
}

function paint(name: string, points: MapPoint[], mode: MapMode): PathOptions {
  const point = match(name, points);
  if (!point) {
    return { color: "rgba(14,31,26,0.35)", weight: 1, fillColor: "#F7F8F6", fillOpacity: 0.55, dashArray: "4 3" };
  }

  if (mode === "risk") {
    const style = bandFill(point.band ?? "unheard", point.emptyFloor);
    if (point.selected) {
      return { color: "#d3f36b", weight: 3, fillColor: style.fill, fillOpacity: 0.85, className: "map-selected" };
    }
    return {
      color: point.band === "place" ? "#0E1F1A" : "#0e1f1a",
      weight: point.band === "place" ? 2 : 1.2,
      fillColor: style.fill,
      fillOpacity: 0.72,
      dashArray: style.dashed ? "4 3" : undefined,
      className: style.hatch ? "map-hatch" : undefined,
    };
  }

  if (mode === "supply") {
    const peak = Math.max(1, ...points.map((p) => p.kg ?? 0));
    const t = (point.kg ?? 0) / peak;
    const fill = t <= 0 ? "#EEF2EE" : `color-mix(in srgb, #0E1F1A ${Math.round(20 + t * 70)}%, #D3F36B)`;
    return {
      color: point.selected ? "#d3f36b" : "#0e1f1a",
      weight: point.selected ? 3 : 1.3,
      fillColor: typeof fill === "string" ? (t <= 0 ? "#EEF2EE" : "#1a3a2e") : "#1a3a2e",
      fillOpacity: 0.25 + t * 0.55,
    };
  }

  if (mode === "heard") {
    if (point.speakers <= 0) {
      return { color: "#0e1f1a", weight: 1, fillColor: "#EEF2EE", fillOpacity: 0.6, className: point.members > 0 ? "map-hatch" : undefined };
    }
    return {
      color: point.selected ? "#d3f36b" : "#0e1f1a",
      weight: point.selected ? 3 : 1.4,
      fillColor: "#1a3a2e",
      fillOpacity: Math.min(0.85, 0.25 + point.speakers * 0.08),
    };
  }

  // classic
  if (point.hot && point.selected) {
    return { color: "#d3f36b", weight: 3, fillColor: "#f0c419", fillOpacity: 0.55 };
  }
  if (point.hot) {
    return { color: "#8a6a00", weight: 1.6, fillColor: "#f0c419", fillOpacity: 0.48 };
  }
  if (point.selected) {
    return { color: "#0e1f1a", weight: 2.4, fillColor: "#d3f36b", fillOpacity: 0.72 };
  }
  if (point.speakers > 0) {
    return { color: "#0e1f1a", weight: 1.5, fillColor: "#1a3a2e", fillOpacity: 0.42 };
  }
  return { color: "#0e1f1a", weight: 1.5, fillColor: "#d3f36b", fillOpacity: 0.55 };
}

function caption(name: string, points: MapPoint[], mode: MapMode) {
  const point = match(name, points);
  if (!point) return name;
  if (point.tooltip) return point.tooltip;
  if (mode === "risk") {
    if (point.masked) return `${point.name}<br>Too few heard to show`;
    if (point.emptyFloor) return `${point.name}<br>No members on the floor`;
    const band = point.band ? RISK_LABELS[point.band].place : "";
    const issue = point.topIssue ? point.topIssue.replaceAll("_", " ") : "";
    const share =
      point.readingN != null && point.readingNTotal != null ? `${point.readingN} of ${point.readingNTotal}` : "";
    return `${point.name}<br>${band}${issue ? `: ${issue}` : ""}${share ? `. ${share} speakers.` : ""}`;
  }
  if (point.speakers > 0) return `${point.name}<br>${point.speakers} speakers · ${point.members} published`;
  return `${point.name}<br>${point.members} published`;
}

let counties: Promise<GeoJsonObject> | null = null;

function loadCounties() {
  counties ??= fetch("/data/kenya-counties.geojson")
    .then((response) => response.json() as Promise<GeoJsonObject>)
    .catch((error) => {
      counties = null;
      throw error;
    });
  return counties;
}

function FitKenya() {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(
        [
          [-4.72, 33.9],
          [5.05, 41.91],
        ],
        { padding: [12, 12] },
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

export default function KenyaMapCanvas({ points, mode = "classic" }: { points: MapPoint[]; mode?: MapMode }) {
  const router = useRouter();
  const [data, setData] = useState<GeoJsonObject | null>(null);

  useEffect(() => {
    let cancel = false;
    loadCounties()
      .then((json) => {
        if (!cancel) setData(json);
      })
      .catch(() => {
        if (!cancel) setData(null);
      });
    return () => {
      cancel = true;
    };
  }, []);

  const paintKey = points
    .map((point) => `${point.id}:${point.speakers}:${point.members}:${point.hot}:${point.selected}:${point.band}:${point.kg ?? 0}`)
    .join("|");

  return (
    <div className="real-map">
      <MapContainer center={[-0.23, 37.9]} zoom={6} zoomSnap={0.25} scrollWheelZoom={false} attributionControl className="real-map__canvas">
        <TileLayer
          attribution='Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
        />
        <FitKenya />
        {data ? (
          <GeoJSON
            key={`${mode}:${paintKey}`}
            data={data}
            style={(feature) => paint(String((feature as Feature | undefined)?.properties?.shapeName ?? ""), points, mode)}
            onEachFeature={(feature, layer: Layer) => {
              const name = String((feature as Feature).properties?.shapeName ?? "");
              const point = match(name, points);
              const path = layer as Path;
              path.bindTooltip(caption(name, points, mode), { sticky: true, opacity: 0.96 });
              path.on("mouseover", () => path.setStyle({ weight: 2.2, fillOpacity: 0.92 }));
              path.on("mouseout", () => path.setStyle(paint(name, points, mode)));
              path.on("add", () => {
                const el = path.getElement() as SVGElement | undefined;
                if (el) el.style.cursor = point?.href ? "pointer" : "default";
              });
              if (point?.href) path.on("click", () => router.push(point.href!));
            }}
          />
        ) : null}
      </MapContainer>
      <p className="map-note">County boundaries: geoBoundaries (CC BY 4.0). Streets and place names: Esri World Street Map.</p>
    </div>
  );
}
