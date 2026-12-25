import { FILTER_FAVORIT_SEMUA } from "@/data/favorit";
import { Produk } from "@/types/produk";

// Daftar id favorit -> produk di katalog (id yang sudah tidak ada di katalog dilewati)
export function produkDariIds(
  ids: readonly string[],
  katalog: readonly Produk[],
): Produk[] {
  return ids.flatMap((id) => {
    const produk = katalog.find((p) => p.id === id);
    return produk ? [produk] : [];
  });
}

export function saringFavorit<T extends Produk>(
  produk: readonly T[],
  cari: string,
  filterId: string,
): T[] {
  const kata = cari.trim().toLowerCase();
  return produk.filter(
    (p) =>
      p.nama.toLowerCase().includes(kata) &&
      (filterId === FILTER_FAVORIT_SEMUA || (p.tag ?? []).includes(filterId)),
  );
}
