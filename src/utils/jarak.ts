import { BATAS_JARAK_KM, PASAR } from "@/data/pasar";

type Titik = { latitude: number; longitude: number };

const RADIUS_BUMI_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

// Jarak garis lurus (haversine) dua titik, dalam km
export function hitungJarakKm(a: Titik, b: Titik): number {
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIUS_BUMI_KM * Math.asin(Math.sqrt(h));
}

// Jarak titik ke pasar acuan
export const jarakKePasar = (t: Titik) => hitungJarakKm(t, PASAR);

export function dalamJangkauan(jarakKm: number): boolean {
  return jarakKm <= BATAS_JARAK_KM;
}

// 3.24 -> "3,2"
export function formatKm(km: number): string {
  return km.toFixed(1).replace(".", ",");
}
