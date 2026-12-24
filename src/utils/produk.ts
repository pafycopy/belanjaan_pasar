import { KATEGORI_PRODUK_SEMUA } from "@/data/produk";
import { katalogStore } from "@/services/katalogstore";
import { Produk } from "@/types/produk";
import { formatRibuan } from "@/utils/angka";

// 39000 -> "Rp 39.000"
export function formatHarga(harga: number): string {
  return `Rp ${formatRibuan(harga)}`;
}

export function cariProduk(id?: string): Produk | undefined {
  return id ? katalogStore.ambil(id) : undefined;
}

export function hitungSubtotal(harga: number, jumlah: number): number {
  return Math.round(harga * jumlah);
}
// "ekor" -> "Ekor"
export function kapital(teks: string): string {
  return teks.charAt(0).toUpperCase() + teks.slice(1);
}

// Saring berdasarkan kata pencarian (nama) dan kategori (Produk.tag)
// Selisih harga normal dan harga promo (0 bila bukan promo)
export function hematRupiah(p: Pick<Produk, "harga" | "hargaCoret">): number {
  return p.hargaCoret != null && p.hargaCoret > p.harga
    ? p.hargaCoret - p.harga
    : 0;
}

export function adaPromo(p: Pick<Produk, "harga" | "hargaCoret">): boolean {
  return hematRupiah(p) > 0;
}

export function saringProduk(
  produk: readonly Produk[],
  cari: string,
  kategoriId: string,
): Produk[] {
  const kata = cari.trim().toLowerCase();
  return produk.filter(
    (p) =>
      p.nama.toLowerCase().includes(kata) &&
      (kategoriId === KATEGORI_PRODUK_SEMUA ||
        (p.tag ?? []).includes(kategoriId)),
  );
}

export function persenDiskonProduk(
  p: Pick<Produk, "harga" | "hargaCoret" | "persenDiskon">,
): number {
  if (!adaPromo(p)) return 0;
  return (
    p.persenDiskon ?? Math.round((hematRupiah(p) / (p.hargaCoret || 1)) * 100)
  );
}
