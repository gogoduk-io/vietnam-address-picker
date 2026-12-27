"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, Loader2 } from "lucide-react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const DEFAULT_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ||
  "https://tiles.openfreemap.org/styles/liberty";

type MapPickerProps = {
  lat: number;
  lon: number;
  focusSeq: number;
  isReverseLoading: boolean;
  onPinMove: (lat: number, lon: number) => void;
};

export function MapPicker({
  lat,
  lon,
  focusSeq,
  isReverseLoading,
  onPinMove,
}: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onPinMoveRef = useRef(onPinMove);
  const initialCoordsRef = useRef({ lat, lon });
  const [locating, setLocating] = useState(false);

  onPinMoveRef.current = onPinMove;

  useEffect(() => {
    if (!containerRef.current) return;
    let disposed = false;

    async function initMap() {
      const maplibregl = (await import("maplibre-gl")).default;
      if (disposed || !containerRef.current) return;

      const { lat: initLat, lon: initLon } = initialCoordsRef.current;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: DEFAULT_STYLE_URL,
        center: [initLon, initLat],
        zoom: 15,
        attributionControl: false,
      });

      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        "top-right",
      );
      map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        "bottom-right",
      );

      const marker = new maplibregl.Marker({
        color: "#0f766e",
        draggable: true,
      })
        .setLngLat([initLon, initLat])
        .addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLngLat();
        onPinMoveRef.current(pos.lat, pos.lng);
      });

      map.on("click", (event) => {
        const { lat: nextLat, lng: nextLon } = event.lngLat;
        marker.setLngLat([nextLon, nextLat]);
        onPinMoveRef.current(nextLat, nextLon);
      });

      mapRef.current = map;
      markerRef.current = marker;
    }

    void initMap();

    return () => {
      disposed = true;
      markerRef.current?.remove();
      mapRef.current?.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (focusSeq === 0) return;
    markerRef.current?.setLngLat([lon, lat]);
    mapRef.current?.flyTo({
      center: [lon, lat],
      zoom: 16,
      speed: 1.4,
      essential: true,
    });
  }, [lat, lon, focusSeq]);

  function handleLocateMe() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLat = position.coords.latitude;
        const nextLon = position.coords.longitude;
        markerRef.current?.setLngLat([nextLon, nextLat]);
        mapRef.current?.flyTo({ center: [nextLon, nextLat], zoom: 16 });
        onPinMoveRef.current(nextLat, nextLon);
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
      <div ref={containerRef} className="h-full w-full" />

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur">
        {isReverseLoading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />
            <span>Đang lấy địa chỉ...</span>
          </>
        ) : (
          <span>Click hoặc kéo ghim trên bản đồ</span>
        )}
      </div>

      <button
        type="button"
        onClick={handleLocateMe}
        disabled={locating}
        className="absolute bottom-8 right-3 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm backdrop-blur transition hover:border-brand-500 hover:text-brand-800 disabled:opacity-60"
      >
        {locating ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />
        ) : (
          <Crosshair className="h-3.5 w-3.5 text-brand-600" />
        )}
        <span>Vị trí của tôi</span>
      </button>
    </div>
  );
}
