import { kirimJson } from "@/services/api";
import type { Koordinat } from "@/services/lokasi";

type PasarCekApi = {
  market_id: number;
  name: string;
  address: string | null;
  latitude: number;
  longitude: number;
  distance_km: number;
  duration_min: number | null;
};

type CekLokasiApi = {
  serviceable: boolean;
  max_distance_km: number;
  method: "route" | "straight_line";
  requires_choice: boolean;
  auto_selected_market_id: number | null;
  markets: PasarCekApi[];
};

export type PasarPilihan = {
  id: number;
  nama: string;
  alamat: string | null;
  latitude: number;
  longitude: number;
  jarakKm: number; // jarak tempuh (rute jalan)
  durasiMenit: number | null;
};

export type HasilCekLokasi = {
  dalamJangkauan: boolean;
  batasKm: number;
  metode: "route" | "straight_line"; // straight_line = Mapbox sedang gagal, jarak hanya perkiraan
  perluPilih: boolean; // lebih dari satu pasar: customer yang memilih
  pasarOtomatisId: number | null; // terisi bila pasarnya tepat satu
  pasar: PasarPilihan[]; // urut dari yang terdekat
};

/** Tanya backend: pasar mana yang melayani titik ini (jarak tempuh, bukan garis lurus). */
export async function cekLokasi(titik: Koordinat, sinyal?: AbortSignal): Promise<HasilCekLokasi> {
  const r = await kirimJson<CekLokasiApi>(
    "/api/location/check",
    { latitude: titik.latitude, longitude: titik.longitude },
    sinyal,
  );
  return {
    dalamJangkauan: r.serviceable,
    batasKm: r.max_distance_km,
    metode: r.method,
    perluPilih: r.requires_choice,
    pasarOtomatisId: r.auto_selected_market_id,
    pasar: r.markets.map((m) => ({
      id: m.market_id,
      nama: m.name,
      alamat: m.address,
      latitude: m.latitude,
      longitude: m.longitude,
      jarakKm: m.distance_km,
      durasiMenit: m.duration_min,
    })),
  };
}