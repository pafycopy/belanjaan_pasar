import { ChipItem } from "@/components/ui/chipgroup";

export const FILTER_FAVORIT_SEMUA = "semua";

// Chip tetap di halaman Favorit; chip kategori ditambahkan dari katalog API (lihat app/favorit.tsx).
// `id` selain "semua" dicocokkan dengan Produk.tag
export const FILTER_FAVORIT_TETAP: readonly ChipItem[] = [
  { id: FILTER_FAVORIT_SEMUA, label: "Semua" },
  { id: "promo", label: "PROMO" },
];
