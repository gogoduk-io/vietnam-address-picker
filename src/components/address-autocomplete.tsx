"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import type {
  ApiMode,
  PickerPrediction,
  ResolveApiResponse,
  SelectedAddress,
  SuggestApiResponse,
} from "@/lib/picker-types";

const QUICK_SAMPLES = [
  "201 Trần Não, Quận 2",
  "Hồ Hoàn Kiếm, Hà Nội",
  "Cầu Rồng, Đà Nẵng",
];

type AddressAutocompleteProps = {
  biasLat: number;
  biasLon: number;
  onSelect: (address: SelectedAddress) => void;
  onModeChange: (mode: ApiMode) => void;
  onError: (message: string | null) => void;
};

export function AddressAutocomplete({
  biasLat,
  biasLon,
  onSelect,
  onModeChange,
  onError,
}: AddressAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [predictions, setPredictions] = useState<PickerPrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const sessionTokenRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const skipNextFetchRef = useRef(false);

  function getSessionToken(): string {
    if (!sessionTokenRef.current) {
      sessionTokenRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }
    return sessionTokenRef.current;
  }

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      abortRef.current?.abort();
      setPredictions([]);
      setIsOpen(false);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      onError(null);
      try {
        const params = new URLSearchParams({
          input: trimmed,
          lang: "vi",
          country: "VN",
          sessionToken: getSessionToken(),
          focusLat: String(biasLat),
          focusLon: String(biasLon),
        });
        const res = await fetch(`/api/geo/suggest?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as SuggestApiResponse & { error?: string };

        if (!res.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }

        onModeChange(data.mode);
        setPredictions(data.predictions ?? []);
        setActiveIndex(data.predictions?.length ? 0 : -1);
        setIsOpen(true);
      } catch (err) {
        if ((err as { name?: string }).name === "AbortError") return;
        onError(
          err instanceof Error ? err.message : "Không thể tải gợi ý địa chỉ.",
        );
        setPredictions([]);
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => window.clearTimeout(timer);
  }, [query, biasLat, biasLon, onModeChange, onError]);

  async function handleChoosePrediction(item: PickerPrediction) {
    setResolving(true);
    setIsOpen(false);
    onError(null);
    skipNextFetchRef.current = true;
    setQuery(item.text || item.mainText);

    try {
      const params = new URLSearchParams({
        id: item.placeId,
        lang: "vi",
        sessionToken: getSessionToken(),
      });
      const res = await fetch(`/api/geo/resolve?${params.toString()}`);
      const data = (await res.json()) as ResolveApiResponse & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      sessionTokenRef.current = null;
      onModeChange(data.mode);
      onSelect({
        placeId: data.result.placeId,
        name: data.result.name,
        address: data.result.address,
        lat: data.result.lat,
        lon: data.result.lon,
        city: data.result.city ?? null,
        district: data.result.district ?? null,
        country: data.result.country,
        mode: data.mode,
      });
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Không thể lấy chi tiết địa điểm.",
      );
    } finally {
      setResolving(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || predictions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % predictions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? predictions.length - 1 : prev - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      void handleChoosePrediction(predictions[activeIndex]);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (predictions.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Tìm địa chỉ (VD: 201 Trần Não, Quận 2)..."
          autoComplete="off"
          aria-label="Tìm kiếm địa chỉ Việt Nam"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 sm:text-sm"
        />

        <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {(loading || resolving) && (
            <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
          )}
          {query && !loading && !resolving && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setPredictions([]);
                setIsOpen(false);
                sessionTokenRef.current = null;
                onError(null);
              }}
              aria-label="Xóa từ khóa"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isOpen && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
            {predictions.length === 0 ? (
              <p className="px-3 py-2.5 text-xs text-slate-500">
                Không tìm thấy địa chỉ phù hợp. Hãy thử từ khóa khác hoặc click
                trực tiếp trên bản đồ.
              </p>
            ) : (
              <ul role="listbox" className="space-y-0.5">
                {predictions.map((item, idx) => (
                  <li key={item.placeId} role="option" aria-selected={idx === activeIndex}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => void handleChoosePrediction(item)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                        idx === activeIndex
                          ? "bg-brand-50 text-brand-900"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {item.mainText || item.text}
                        </p>
                        {item.secondaryText && (
                          <p className="truncate text-xs text-slate-500">
                            {item.secondaryText}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-400">Thử nhanh:</span>
        {QUICK_SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              skipNextFetchRef.current = false;
              setQuery(sample);
            }}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-800"
          >
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
}
