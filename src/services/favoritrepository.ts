import { ambilJson, hapusJson, ubahJson } from "@/services/api";
import type { Produk } from "@/types/produk";

export type ProdukFavorit = Produk & {
  idProduk: number;
  tersedia: boolean;
  kategori?: string;
};

type FavoritApiItem = {
  product_id: number;
  market_product_id: number | null;
  name: string;
  unit: string | null;
  image_url: string | null;
  category_id: number;
  category_name: string;
  weight_grams: number;
  rating_avg: number;
  rating_count: number;
  is_available: boolean;
  stock: number;
  final_price: number | null;
  original_price: number | null;
};

function petaFavorit(i: FavoritApiItem): ProdukFavorit {
  const harga = i.final_price ?? 0;
  const promo = i.original_price !== null && i.original_price > harga;
  return {
    // Produk yang tidak dijual di pasar ini tidak punya market_product_id
    id: i.market_product_id ? String(i.market_product_id) : `p-${i.product_id}`,
    idProduk: i.product_id,
    nama: i.name,
    harga,
    satuan: i.unit ?? undefined,
    gambar: i.image_url ? { uri: i.image_url } : undefined,
    stok: i.stock,
    tag: promo ? [String(i.category_id), "promo"] : [String(i.category_id)],
    tersedia: i.is_available,
    kategori: i.category_name,
    beratBersihGram: i.weight_grams || undefined,
    ratingRata: i.rating_avg,
    jumlahRating: i.rating_count,
    hargaCoret: promo ? (i.original_price as number) : undefined,
    persenDiskon: promo
      ? Math.round((1 - harga / (i.original_price as number)) * 100)
      : undefined,
  };
}

export interface FavoritRepository {
  ambilSemua(): Promise<number[]>;
  tambah(idProduk: number): Promise<void>;
  hapus(idProduk: number): Promise<void>;
  ambilProduk(pasarId: number): Promise<ProdukFavorit[]>;
}

const favoritApi: FavoritRepository = {
  async ambilSemua() {
    const res = await ambilJson<{ data: number[] }>("/api/customer/favorites");
    return res.data;
  },

  async tambah(idProduk) {
    await ubahJson(`/api/customer/favorites/${idProduk}`);
  },

  async hapus(idProduk) {
    await hapusJson(`/api/customer/favorites/${idProduk}`);
  },

  async ambilProduk(pasarId) {
    const res = await ambilJson<{ data: FavoritApiItem[] }>(
      "/api/customer/favorites/products",
      { market_id: pasarId },
    );
    return res.data.map(petaFavorit);
  },
};

export const favoritRepository: FavoritRepository = favoritApi;
