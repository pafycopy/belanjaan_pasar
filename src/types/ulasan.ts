// Bentuk respons API ulasan (snake_case, apa adanya dari backend).
// Sumber: ProductReviewResource dan ProductReviewController di belanjaan_pasar_backend.
export type UlasanApi = {
  product_review_id: number;
  rating: number;
  comment: string | null;
  reviewer_name: string;
  created_at: string | null;
};

export type RingkasanUlasanApi = {
  rating_avg: number;
  rating_count: number;
  distribution: Record<string, number>; // kunci "5" sampai "1"
};

export type HalamanUlasanApi = {
  data: UlasanApi[];
  links: { next: string | null };
  meta: { current_page: number; last_page: number };
  summary: RingkasanUlasanApi;
};

// Bentuk yang dipakai di aplikasi (camelCase / bahasa Indonesia, mengikuti konvensi repo lu).
export type UlasanProduk = {
  id: string;
  rating: number;
  komentar: string;
  nama: string;
  dibuatPada?: string; // ISO 8601
};

export type RingkasanUlasan = {
  rataRata: number;
  jumlah: number;
  sebaran: Record<1 | 2 | 3 | 4 | 5, number>; // jumlah ulasan per bintang
};