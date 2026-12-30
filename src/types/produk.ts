import { ImageSource } from "expo-image";

export type Produk = {
  id: string;
  nama: string;
  harga: number; // Rupiah per satuan
  satuan?: string; // ekor, kg, ikat, ...
  toko?: string;
  gambar?: ImageSource | number; // require(...) untuk .jpg/.png/.svg, atau { uri: "https://..." }
  ringkas?: string[]; // baris keterangan singkat di bawah nama
  deskripsi?: string;
  stok?: number;
  terjual?: number;
  hargaCoret?: number; // harga normal sebelum promo; bila lebih besar dari `harga`, produk tampil sebagai promo
  varian?: string[]; // teks varian yang ditampilkan di bawah nama produk
  tag?: string[]; // penanda untuk filter, mis. "promo", "ayam-bebek", "partingan"
  beratBersihGram?: number; // estimasi berat bersih per satuan, untuk kapasitas keranjang
  beratHidupGram?: number;
  pilihanJumlah?: number[]; // tombol jumlah cepat (selain "Custom")
  persenDiskon?: number; // persen badge dari backend (discount_percent)
  ratingRata?: number; // rata-rata rating produk dari backend
  jumlahRating?: number;
  namaKategori?: string; // nama kategori dari backend, tampil sebagai chip di detail
  promoBerakhirPada?: string; // ISO 8601, untuk hitung mundur promo
};
