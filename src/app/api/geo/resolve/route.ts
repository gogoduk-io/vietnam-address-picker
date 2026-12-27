import { NextRequest, NextResponse } from "next/server";
import { GoGoDukError } from "@gogoduk/sdk";
import { findDemoPlaceById, getGoGoDukClient } from "@/lib/gogoduk";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const id = (sp.get("id") ?? "").trim();

  if (!id) {
    return NextResponse.json(
      { error: "Parameter `id` is required." },
      { status: 400 },
    );
  }

  const lang = sp.get("lang") ?? "vi";
  const sessionToken = sp.get("sessionToken") ?? undefined;

  const client = getGoGoDukClient();
  if (!client) {
    const place = findDemoPlaceById(id);
    if (!place) {
      return NextResponse.json({ error: "Demo place not found." }, { status: 404 });
    }
    return NextResponse.json({
      mode: "demo",
      result: {
        placeId: place.placeId,
        name: place.name,
        address: place.address,
        lat: place.lat,
        lon: place.lon,
        district: place.district,
        city: place.city,
        country: place.country,
        types: ["street_address"],
      },
    });
  }

  try {
    const data = await client.placeResolve({ id, lang, sessionToken });
    return NextResponse.json({
      mode: "live",
      result: data.result,
    });
  } catch (err) {
    if (err instanceof GoGoDukError) {
      return NextResponse.json(
        { error: err.message, requestId: err.requestId },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 },
      );
    }
    return NextResponse.json(
      { error: "Failed to resolve place details." },
      { status: 500 },
    );
  }
}
