// Bentuk respons API katalog backend (Laravel). Nama field mengikuti JSON apa adanya (snake_case).
// Sumber: CatalogProductResource, ProductController, CategoryController di belanjaan_pasar_backend.

export type KategoriApi = {
  category_id: number;
  name: string;
  description?: string | null;
  products_count?: number;
};

export type PasarApi = {
  market_id: number;
  name: string;
};

export type ProdukApi = {
  market_product_id: number;
  product_id: number;
  name: string;
  unit: string;
  weight_grams: number;
  image_url: string | null;
  category: Pick<KategoriApi, "category_id" | "name">;
  market: PasarApi;
  final_price: number;
  original_price: number | null;
  discount_amount: number;
  discount_percent: number | null;
  rating_avg: number;
  rating_count: number;
  stock: number;
  // Hanya ada di GET /catalog/products/{id}
  description?: string | null;
  discount_ends_at?: string | null;
};

export type PasarTerdekatApi = PasarApi & { distance_km: number };

// GET /api/catalog/products?latitude=..&longitude=..
export type HalamanProdukApi = {
  data: ProdukApi[];
  links: { first: string | null; last: string | null; prev: string | null; next: string | null };
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  market: PasarTerdekatApi;
};

// GET /api/catalog/products/{marketProduct}
export type DetailProdukApi = { data: ProdukApi };

// GET /api/catalog/categories
export type DaftarKategoriApi = { data: KategoriApi[] };
