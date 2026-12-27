# Vietnam Address Picker

Open-source **Next.js 15 + TypeScript + MapLibre GL JS** starter for **Vietnam address autocomplete, draggable pin picking, and reverse geocoding** — powered by [`@gogoduk/sdk`](https://www.npmjs.com/package/@gogoduk/sdk).

No credit card required. Works out of the box in **Demo Mode**, or plug in a free GoGoDuk API key for live Vietnam-wide geocoding.

> **Template chọn địa chỉ Việt Nam mã nguồn mở** — hỗ trợ tìm kiếm cả **34 tỉnh thành sau sáp nhập** lẫn **địa chỉ hành chính cũ** (VD: gõ `"201 Trần Não, Quận 2"` vẫn ra đúng Phường An Khánh, TP. Hồ Chí Minh), kéo thả ghim trên bản đồ MapLibre GL và proxy API key an toàn ở server.

---

## Features

- **Vietnam Address Autocomplete** — Debounced search (`280ms`), keyboard navigation (`↑` / `↓` / `Enter` / `Esc`), `AbortController`, and session tokens for clean lookup flows.
- **Old & New Admin Units** — Seamlessly handles both post-2025 merged 2-tier administrative boundaries (`Tỉnh/TP` + `Phường/Xã`) and legacy district queries.
- **Interactive MapLibre GL JS Pin Picker** — Uses free OpenFreeMap vector tiles by default (no Mapbox or Google Maps key needed). Drag the pin or click anywhere on the map to reverse geocode.
- **Secure Server-Side Proxy** — Your `GOGODUK_API_KEY` stays strictly in Next.js Route Handlers (`/api/geo/*`) and is never exposed to the browser.
- **Built-in Demo Mode** — Runs immediately after `pnpm dev` with sample Vietnamese addresses before you add an API key.
- **Mobile Ready** — Responsive layout tested down to `393px` viewports with iOS-safe input sizing.

---

## Free Forever API Quota

Create a free API key in 30 seconds at **[app.gogoduk.com](https://app.gogoduk.com)**:

- **500 Live requests/day** + **200 Sandbox requests/day** (reset daily at 00:00 UTC+7)
- Up to **180 requests/minute**
- No credit card required

---

## Quick Start

```bash
git clone https://github.com/gogoduk-io/vietnam-address-picker.git
cd vietnam-address-picker

pnpm install
cp .env.example .env.local
# Optional: paste your free GOGODUK_API_KEY into .env.local

pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Architecture

```text
Browser (AddressAutocomplete + MapPicker)
   │
   ├── GET /api/geo/suggest?input=...       ──▶ GoGoDukClient.suggest()
   ├── GET /api/geo/resolve?id=...          ──▶ GoGoDukClient.placeResolve()
   └── GET /api/geo/reverse?lat=...&lon=... ──▶ GoGoDukClient.reverse() + reverseGeocode()
                                                      │
                                                      ▼
                                            https://api.gogoduk.com
```

Keeping `@gogoduk/sdk` inside Next.js Route Handlers ensures your `X-API-Key` header is never bundled into client JavaScript.

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GOGODUK_API_KEY` | No (Demo Mode if empty) | — | Your API key from [app.gogoduk.com](https://app.gogoduk.com) |
| `GOGODUK_BASE_URL` | No | `https://api.gogoduk.com` | Optional API base URL override |
| `NEXT_PUBLIC_MAP_STYLE_URL` | No | `https://tiles.openfreemap.org/styles/liberty` | MapLibre GL vector tile style URL |

---

## Links

- **Website:** [gogoduk.com](https://gogoduk.com)
- **API Docs:** [gogoduk.com/docs](https://gogoduk.com/docs)
- **TypeScript SDK:** [`@gogoduk/sdk`](https://www.npmjs.com/package/@gogoduk/sdk) · [github.com/gogoduk-io/sdk-ts](https://github.com/gogoduk-io/sdk-ts)
- **MCP Server:** [gogoduk.com/docs/mcp](https://gogoduk.com/docs/mcp)
- **Support:** [support@gogoduk.com](mailto:support@gogoduk.com) · [Telegram @gogoduk](https://t.me/gogoduk)

## License

[MIT](./LICENSE) © 2026 gogoduk-io
