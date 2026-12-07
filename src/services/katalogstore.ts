import type { ProdukKatalog } from "@/services/katalogmapper";

/**
 * Penyimpan produk di memori (di luar React) supaya `cariProduk(id)` tetap sinkron dipakai
 * di keranjang, checkout, favorit, pesanan, dst. Diisi oleh KatalogProvider setelah data
 * dari cache / API tiba. Satu id = satu produk terbaru yang pernah dilihat app.
 */
const peta = new Map<string, ProdukKatalog>();
const pendengar = new Set<() => void>();
let versi = 0;
let salinan: ProdukKatalog[] = [];

function umumkan() {
  versi += 1;
  salinan = Array.from(peta.values());
  pendengar.forEach((fn) => fn());
}

export const katalogStore = {
  ambil: (id: string): ProdukKatalog | undefined => peta.get(id),
  semua: (): readonly ProdukKatalog[] => salinan,
  versi: (): number => versi,

  isi(daftar: readonly ProdukKatalog[]) {
    if (daftar.length === 0) return;
    for (const baru of daftar) {
      const lama = peta.get(baru.id);
      peta.set(baru.id, {
        ...baru,
        // Daftar produk tidak membawa deskripsi / batas promo (hanya endpoint detail): jangan hilangkan.
        deskripsi: baru.deskripsi ?? lama?.deskripsi,
        promoBerakhirPada:
          baru.hargaCoret !== undefined ? (baru.promoBerakhirPada ?? lama?.promoBerakhirPada) : undefined,
      });
    }
    umumkan();
  },

  subscribe(fn: () => void): () => void {
    pendengar.add(fn);
    return () => {
      pendengar.delete(fn);
    };
  },
};
