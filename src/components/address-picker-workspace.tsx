"use client";

import { useCallback, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { MapPicker } from "@/components/map-picker";
import type {
  ApiMode,
  ReverseApiResponse,
  SelectedAddress,
} from "@/lib/picker-types";

const INITIAL_ADDRESS: SelectedAddress = {
  placeId: "demo-tran-nao-201",
  name: "201 Trần Não",
  address: "201 Trần Não, Phường An Khánh, TP. Hồ Chí Minh",
  lat: 10.793112,
  lon: 106.732458,
  city: "TP. Hồ Chí Minh",
  district: "Phường An Khánh",
  country: "VN",
  mode: "demo",
};

type AddressPickerWorkspaceProps = {
  initialMode: ApiMode;
};

export function AddressPickerWorkspace({
  initialMode,
}: AddressPickerWorkspaceProps) {
  const [mode, setMode] = useState<ApiMode>(initialMode);
  const [selected, setSelected] = useState<SelectedAddress>({
    ...INITIAL_ADDRESS,
    mode: initialMode,
  });
  const [focusSeq, setFocusSeq] = useState(0);
  const [reverseLoading, setReverseLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  const handleSelectAutocomplete = useCallback((address: SelectedAddress) => {
    setSelected(address);
    setFocusSeq((n) => n + 1);
    setError(null);
  }, []);

  const handlePinMove = useCallback(async (lat: number, lon: number) => {
    setReverseLoading(true);
    setError(null);
    setSelected((prev) => ({
      ...prev,
      lat,
      lon,
    }));

    try {
      const params = new URLSearchParams({
        lat: String(lat),
        lon: String(lon),
      });
      const res = await fetch(`/api/geo/reverse?${params.toString()}`);
      const data = (await res.json()) as ReverseApiResponse & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      setMode(data.mode);
      setSelected({
        placeId: data.placeId ?? `${lat.toFixed(6)},${lon.toFixed(6)}`,
        address: data.address,
        lat: data.lat,
        lon: data.lon,
        city: data.city,
        district: data.district,
        country: "VN",
        distanceKm: data.distanceKm ?? undefined,
        mode: data.mode,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể reverse geocode tọa độ.",
      );
    } finally {
      setReverseLoading(false);
    }
  }, []);

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Clipboard may be unavailable in insecure contexts.
    }
  }

  const coordsText = `${selected.lat.toFixed(6)}, ${selected.lon.toFixed(6)}`;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-5 sm:px-6 lg:py-8">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Vietnam Address Picker
              </h1>
              <p className="text-xs text-slate-500">
                Next.js + MapLibre GL +{" "}
                <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px] font-medium text-slate-700">
                  @gogoduk/sdk
                </code>
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              mode === "live"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                mode === "live" ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {mode === "live" ? "Live API" : "Demo Mode"}
          </span>
        </header>

        <div className="grid flex-1 gap-5 lg:grid-cols-12">
          <section className="flex flex-col gap-4 lg:col-span-5">
            {mode === "demo" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                Đang chạy <strong>Demo Mode</strong> với 5 địa điểm mẫu. Thêm{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                  GOGODUK_API_KEY
                </code>{" "}
                vào <code className="font-mono text-[11px]">.env.local</code> để
                tra cứu toàn bộ địa chỉ Việt Nam miễn phí (500 Live + 200 Sandbox
                req/ngày).
              </div>
            )}

            <AddressAutocomplete
              biasLat={selected.lat}
              biasLon={selected.lon}
              onSelect={handleSelectAutocomplete}
              onModeChange={setMode}
              onError={setError}
            />

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                    Địa chỉ đã chọn
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-slate-900">
                    {selected.address}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText("address", selected.address)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  {copiedField === "address" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Đã copy</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-[11px] text-slate-500">Tỉnh / Thành phố</p>
                  <p className="mt-0.5 truncate font-semibold text-slate-900">
                    {selected.city || "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-[11px] text-slate-500">Phường / Xã</p>
                  <p className="mt-0.5 truncate font-semibold text-slate-900">
                    {selected.district || "—"}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">Tọa độ (lat, lon)</p>
                  <p className="truncate font-mono font-medium text-slate-800">
                    {coordsText}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText("coords", coordsText)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  {copiedField === "coords" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedField === "coords" ? "Copied" : "Copy"}</span>
                </button>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowJson((open) => !open)}
                  className="flex w-full items-center justify-between text-xs font-medium text-slate-600 transition hover:text-slate-900"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="h-3.5 w-3.5" />
                    JSON Payload
                  </span>
                  {showJson ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showJson && (
                  <div className="relative mt-2">
                    <pre className="max-h-44 overflow-auto rounded-xl bg-slate-900 p-3 text-[11px] leading-relaxed text-emerald-300">
                      {JSON.stringify(selected, null, 2)}
                    </pre>
                    <button
                      type="button"
                      onClick={() =>
                        void copyText("json", JSON.stringify(selected, null, 2))
                      }
                      className="absolute right-2 top-2 rounded-md bg-slate-800 px-2 py-1 text-[10px] font-medium text-slate-200 transition hover:bg-slate-700"
                    >
                      {copiedField === "json" ? "Copied!" : "Copy JSON"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="h-[380px] sm:h-[460px] lg:col-span-7 lg:h-auto lg:min-h-[540px]">
            <MapPicker
              lat={selected.lat}
              lon={selected.lon}
              focusSeq={focusSeq}
              isReverseLoading={reverseLoading}
              onPinMove={(lat, lon) => void handlePinMove(lat, lon)}
            />
          </section>
        </div>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
          <p>
            Powered by{" "}
            <a
              href="https://gogoduk.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand-700 hover:underline"
            >
              GoGoDuk Map API
            </a>{" "}
            · Free forever (500 Live + 200 Sandbox/day)
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://app.gogoduk.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-slate-800"
            >
              Get API Key
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://gogoduk.com/docs/sdks/typescript"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-slate-800"
            >
              Docs
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://github.com/gogoduk-io/sdk-ts"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-slate-800"
            >
              @gogoduk/sdk
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
