import { ambilJson } from "@/services/api";
import type {
  HalamanUlasanApi,
  RingkasanUlasan,
  UlasanProduk,
} from "@/types/ulasan";

export type HalamanUlasan = {
  ulasan: UlasanProduk[];
  ringkasan: RingkasanUlasan;
  halaman: number;
  adaBerikutnya: boolean;
};

type Opsi = {
  halaman?: number;
  perHalaman?: number;
  bintang?: number; // 1 sampai 5; kosong = semua
};

// Tahan terhadap angka yang datang sebagai string atau null.
function angka(nilai: unknown): number {
  const n = typeof nilai === "number" ? nilai : Number(nilai);
  return Number.isFinite(n) ? n : 0;
}

function petaHalaman(api: HalamanUlasanApi): HalamanUlasan {
  const sebaran = api.summary.distribution;

  return {
    ulasan: api.data.map((u) => ({
      id: String(u.product_review_id),
      rating: angka(u.rating),
      komentar: u.comment ?? "",
      nama: u.reviewer_name,
      dibuatPada: u.created_at ?? undefined,
    })),
    ringkasan: {
      rataRata: angka(api.summary.rating_avg),
      jumlah: angka(api.summary.rating_count),
      sebaran: {
        1: angka(sebaran["1"]),
        2: angka(sebaran["2"]),
        3: angka(sebaran["3"]),
        4: angka(sebaran["4"]),
        5: angka(sebaran["5"]),
      },
    },
    halaman: api.meta.current_page,
    adaBerikutnya: api.links.next !== null,
  };
}

/**
 * Ambil ulasan satu produk. `produkId` adalah id produk di aplikasi (market_product_id),
 * sama dengan yang dipakai layar detail.
 */
export async function ambilUlasan(
  produkId: string,
  { halaman = 1, perHalaman = 10, bintang }: Opsi = {},
  sinyal?: AbortSignal,
): Promise<HalamanUlasan> {
  const res = await ambilJson<HalamanUlasanApi>(
    `/api/customer/catalog/products/${produkId}/reviews`,
    { page: halaman, per_page: perHalaman, rating: bintang },
    sinyal,
  );
  return petaHalaman(res);
}