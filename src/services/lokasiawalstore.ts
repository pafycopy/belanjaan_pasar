// Penyimpan sementara (di memori) hasil layar lokasi-awal selama alur daftar:
// lokasi-awal -> register -> verifikasi -> alamat/detail.
// Isinya persis params untuk layar /alamat/detail (semua string): lat, lng, jalan, wilayah,
// kota, kodePos, pasarId, pasarNama, jarakKm.
export type DraftLokasi = Record<string, string>;

let draft: DraftLokasi | null = null;

export const lokasiAwalStore = {
  simpan(d: DraftLokasi) {
    draft = d;
  },
  ambil(): DraftLokasi | null {
    return draft;
  },
  kosongkan() {
    draft = null;
  },
};