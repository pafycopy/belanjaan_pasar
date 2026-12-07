// Titik pasar acuan + batas jarak layanan.
// TODO: ganti koordinat dengan titik pasar yang sebenarnya (buka Google Maps, tekan lama di titik pasar, salin lat/lng).
export const PASAR = {
  nama: "Pasar Alfa Indah",
  latitude: -6.2186,
  longitude: 106.7388,
} as const;

// Pengguna hanya bisa masuk / daftar bila alamatnya paling jauh sekian km dari pasar
export const BATAS_JARAK_KM = 8;
