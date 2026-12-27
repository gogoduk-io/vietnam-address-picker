export type ApiMode = "live" | "demo";

export type PickerPrediction = {
  placeId: string;
  text: string;
  mainText: string;
  secondaryText: string;
  types?: string[];
};

export type SelectedAddress = {
  placeId: string;
  name?: string;
  address: string;
  lat: number;
  lon: number;
  city?: string | null;
  district?: string | null;
  country?: string;
  distanceKm?: number;
  mode: ApiMode;
};

export type SuggestApiResponse = {
  mode: ApiMode;
  predictions: PickerPrediction[];
};

export type ResolveApiResponse = {
  mode: ApiMode;
  result: {
    placeId: string;
    name: string;
    address: string;
    lat: number;
    lon: number;
    types?: string[];
    district?: string;
    city?: string;
    country?: string;
  };
};

export type ReverseApiResponse = {
  mode: ApiMode;
  address: string;
  placeId: string | null;
  lat: number;
  lon: number;
  city: string | null;
  district: string | null;
  distanceKm: number | null;
};
