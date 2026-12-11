export type Alamat = {
  id: string;
  kategori: string; // label kategori, contoh: "Warung / Usaha" (lihat data/kategorialamat.ts)
  namaPenerima: string;
  noHp?: string; // no. HP penerima (untuk kurir)
  jalan: string; // alamat lengkap dan nomor
  alamatLengkap?: string;
  kelurahan?: string;
  wilayah: string; // kecamatan dan kelurahan
  kota?: string; // kota / kabupaten (contoh: "Jakarta Barat")
  rt?: string;
  rw?: string;
  kodePos?: string;
  patokan?: string;
  latitude: number;
  longitude: number;
  jarakKm?: number;
  pasarId?: number; // pasar yang melayani alamat ini (hasil cek lokasi di backend)
  pasarNama?: string;
  isUtama?: boolean;
};

// Data yang diisi dari form. id dibuat oleh repository (nanti: oleh server).
export type AlamatInput = Omit<Alamat, "id">;
