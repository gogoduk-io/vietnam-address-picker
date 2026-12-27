import { NextRequest, NextResponse } from "next/server";
import { GoGoDukError } from "@gogoduk/sdk";
import { findNearestDemoPlace, getGoGoDukClient } from "@/lib/gogoduk";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json(
      { error: "Parameters `lat` and `lon` must be valid numbers." },
      { status: 400 },
    );
  }

  const client = getGoGoDukClient();
  if (!client) {
    const { place, distanceKm } = findNearestDemoPlace(lat, lon);
    const isClose = distanceKm <= 3;
    return NextResponse.json({
      mode: "demo",
      address: isClose
        ? place.address
        : `Tọa độ ${lat.toFixed(6)}, ${lon.toFixed(6)} (Demo mode)`,
      placeId: isClose ? place.placeId : null,
      lat,
      lon,
      city: isClose ? place.city : null,
      district: isClose ? place.district : null,
      distanceKm: isClose ? distanceKm : null,
    });
  }

  try {
    const [reverseSettled, adminSettled] = await Promise.allSettled([
      client.reverse({ lat, lon, size: 1, lang: "vi", country: "VN" }),
      client.reverseGeocode({ lat, lng: lon, levels: [4, 8] }),
    ]);

    const firstError =
      reverseSettled.status === "rejected" && adminSettled.status === "rejected"
        ? reverseSettled.reason
        : null;

    if (firstError) {
      if (firstError instanceof GoGoDukError) {
        return NextResponse.json(
          { error: firstError.message, requestId: firstError.requestId },
          {
            status:
              firstError.status >= 400 && firstError.status < 600
                ? firstError.status
                : 502,
          },
        );
      }
      throw firstError;
    }

    const nearest =
      reverseSettled.status === "fulfilled"
        ? reverseSettled.value.results?.[0]
        : undefined;
    const admin =
      adminSettled.status === "fulfilled" ? adminSettled.value : undefined;

    return NextResponse.json({
      mode: "live",
      address:
        nearest?.address ??
        [admin?.district, admin?.city].filter(Boolean).join(", ") ??
        `${lat.toFixed(6)}, ${lon.toFixed(6)}`,
      placeId: nearest?.place_id ?? null,
      lat,
      lon,
      city: admin?.city ?? nearest?.city ?? null,
      district: admin?.district ?? nearest?.district ?? null,
      distanceKm:
        typeof nearest?.distance_km === "number" ? nearest.distance_km : null,
    });
  } catch (err) {
    if (err instanceof GoGoDukError) {
      return NextResponse.json(
        { error: err.message, requestId: err.requestId },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 },
      );
    }
    return NextResponse.json(
      { error: "Failed to reverse geocode coordinates." },
      { status: 500 },
    );
  }
}
