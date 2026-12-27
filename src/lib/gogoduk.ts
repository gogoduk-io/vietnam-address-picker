import { GoGoDukClient, type Prediction } from "@gogoduk/sdk";

export type DemoPlace = {
  placeId: string;
  name: string;
  address: string;
  secondaryText: string;
  lat: number;
  lon: number;
  city: string;
  district: string;
  country: string;
  aliases: string[];
};

/**
 * Sample Vietnam locations used only when GOGODUK_API_KEY is not set so
 * developers can explore the UI immediately after cloning.
 * Aliases include legacy district names to mirror GoGoDuk's old/new lookup.
 */
export const DEMO_PLACES: DemoPlace[] = [
  {
    placeId: "demo-tran-nao-201",
    name: "201 Trần Não",
    address: "201 Trần Não, Phường An Khánh, TP. Hồ Chí Minh",
    secondaryText: "Phường An Khánh, TP. Hồ Chí Minh (cũ: Quận 2, TP. Thủ Đức)",
    lat: 10.793112,
    lon: 106.732458,
    city: "TP. Hồ Chí Minh",
    district: "Phường An Khánh",
    country: "VN",
    aliases: ["quan 2", "q2", "thu duc", "an khanh", "tran nao", "hcm", "ho chi minh"],
  },
  {
    placeId: "demo-ben-thanh-market",
    name: "Chợ Bến Thành",
    address: "Đường Lê Lợi, Phường Bến Thành, TP. Hồ Chí Minh",
    secondaryText: "Phường Bến Thành, TP. Hồ Chí Minh (cũ: Quận 1)",
    lat: 10.772545,
    lon: 106.698021,
    city: "TP. Hồ Chí Minh",
    district: "Phường Bến Thành",
    country: "VN",
    aliases: ["quan 1", "q1", "ben thanh", "le loi", "cho ben thanh", "hcm", "sai gon"],
  },
  {
    placeId: "demo-landmark-81",
    name: "Landmark 81",
    address: "720A Điện Biên Phủ, Phường Thạnh Mỹ Tây, TP. Hồ Chí Minh",
    secondaryText: "Phường Thạnh Mỹ Tây, TP. Hồ Chí Minh (cũ: Bình Thạnh)",
    lat: 10.795182,
    lon: 106.721851,
    city: "TP. Hồ Chí Minh",
    district: "Phường Thạnh Mỹ Tây",
    country: "VN",
    aliases: ["binh thanh", "vinhomes", "central park", "landmark 81", "dien bien phu"],
  },
  {
    placeId: "demo-hoan-kiem-lake",
    name: "Hồ Hoàn Kiếm",
    address: "Đinh Tiên Hoàng, Phường Hoàn Kiếm, Hà Nội",
    secondaryText: "Phường Hoàn Kiếm, Hà Nội (cũ: Quận Hoàn Kiếm)",
    lat: 21.028511,
    lon: 105.854164,
    city: "Hà Nội",
    district: "Phường Hoàn Kiếm",
    country: "VN",
    aliases: ["ho guom", "hoan kiem", "dinh tien hoang", "ha noi", "hanoi"],
  },
  {
    placeId: "demo-dragon-bridge",
    name: "Cầu Rồng",
    address: "Nguyễn Văn Linh, Phường An Hải, Đà Nẵng",
    secondaryText: "Phường An Hải, Đà Nẵng (cũ: Quận Sơn Trà)",
    lat: 16.061102,
    lon: 108.227512,
    city: "Đà Nẵng",
    district: "Phường An Hải",
    country: "VN",
    aliases: ["cau rong", "son tra", "hai chau", "nguyen van linh", "da nang", "danang"],
  },
];

export function isLiveMode(): boolean {
  return Boolean(process.env.GOGODUK_API_KEY?.trim());
}

export function getGoGoDukClient(): GoGoDukClient | null {
  const apiKey = process.env.GOGODUK_API_KEY?.trim();
  if (!apiKey) return null;

  return new GoGoDukClient({
    apiKey,
    baseUrl: process.env.GOGODUK_BASE_URL?.trim() || undefined,
    timeoutMs: 10_000,
  });
}

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function searchDemoPlaces(input: string): Prediction[] {
  const q = normalizeVietnamese(input);
  const matched = DEMO_PLACES.filter((place) => {
    const haystack = normalizeVietnamese(
      [place.name, place.address, place.secondaryText, ...place.aliases].join(" "),
    );
    return haystack.includes(q);
  });

  const list = matched.length > 0 ? matched : [];
  return list.map((place) => ({
    placeId: place.placeId,
    text: place.address,
    mainText: place.name,
    secondaryText: place.secondaryText,
    types: ["street_address"],
  }));
}

export function findDemoPlaceById(id: string): DemoPlace | undefined {
  return DEMO_PLACES.find((place) => place.placeId === id);
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestDemoPlace(lat: number, lon: number): {
  place: DemoPlace;
  distanceKm: number;
} {
  let nearest = DEMO_PLACES[0];
  let bestDist = haversineKm(lat, lon, nearest.lat, nearest.lon);

  for (const place of DEMO_PLACES.slice(1)) {
    const dist = haversineKm(lat, lon, place.lat, place.lon);
    if (dist < bestDist) {
      nearest = place;
      bestDist = dist;
    }
  }

  return {
    place: nearest,
    distanceKm: Math.round(bestDist * 1000) / 1000,
  };
}
