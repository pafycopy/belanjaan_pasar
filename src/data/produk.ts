import { DefinisiField } from "@/data/formalamat";

/**
 * Konstanta untuk halaman produk. Daftar produk dan kategori sekarang datang dari API
 * (lihat context/katalog.tsx).
 */
// Satuan bila produk tidak menentukan sendiri
export const SATUAN_BAWAAN = "pcs";

// Tombol jumlah cepat bila produk tidak menentukan sendiri
export const PILIHAN_JUMLAH_BAWAAN = [1, 5, 10];

export const FIELD_JUMLAH_CUSTOM: DefinisiField = {
  label: "Jumlah",
  placeholder: "Contoh: 1,5",
  keyboardType: "decimal-pad",
  maxLength: 6,
};
export const KATEGORI_PRODUK_SEMUA = "semua";
