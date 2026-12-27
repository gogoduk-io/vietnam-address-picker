import { NextRequest, NextResponse } from "next/server";
import { GoGoDukError } from "@gogoduk/sdk";
import { getGoGoDukClient, searchDemoPlaces } from "@/lib/gogoduk";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const input = (sp.get("input") ?? "").trim();

  if (input.length < 2) {
    return NextResponse.json(
      { error: "Parameter `input` must be at least 2 characters." },
      { status: 400 },
    );
  }

  const lang = sp.get("lang") ?? "vi";
  const country = sp.get("country") ?? "VN";
  const sessionToken = sp.get("sessionToken") ?? undefined;
  const focusLatRaw = sp.get("focusLat");
  const focusLonRaw = sp.get("focusLon");
  const focusLat = focusLatRaw !== null ? Number(focusLatRaw) : undefined;
  const focusLon = focusLonRaw !== null ? Number(focusLonRaw) : undefined;

  const client = getGoGoDukClient();
  if (!client) {
    return NextResponse.json({
      mode: "demo",
      predictions: searchDemoPlaces(input),
    });
  }

  try {
    const data = await client.suggest({
      input,
      lang,
      country,
      sessionToken,
      focusLat: Number.isFinite(focusLat) ? focusLat : undefined,
      focusLon: Number.isFinite(focusLon) ? focusLon : undefined,
    });

    return NextResponse.json({
      mode: "live",
      predictions: data.predictions ?? [],
    });
  } catch (err) {
    if (err instanceof GoGoDukError) {
      return NextResponse.json(
        { error: err.message, requestId: err.requestId },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 },
      );
    }
    return NextResponse.json(
      { error: "Failed to fetch address suggestions." },
      { status: 500 },
    );
  }
}
