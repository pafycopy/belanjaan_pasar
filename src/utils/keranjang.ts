import { ItemKeranjang, ItemKeranjangInput } from "@/types/keranjang";
import { TARIF_ONGKIR, TarifOngkir } from "@/data/keranjang";
import { Produk } from "@/types/produk";
import { bulatJumlah } from "@/utils/angka";

// Satu produk = satu baris. Catatan baru menimpa; kalau kosong, catatan lama dipertahankan.
export function gabungkanItem(
  daftar: ItemKeranjang[],
  input: ItemKeranjangInput,
  uidBaru: string,
): ItemKeranjang[] {
  const sama = daftar.filter((i) => i.produkId === input.produkId);
  if (sama.length === 0) return [...daftar, { ...input, uid: uidBaru }];

  const utama = sama[0];
  const catatanLama = [...sama]
    .reverse()
    .find((i) => i.catatan?.trim())?.catatan;
  const gabungan: ItemKeranjang = {
    ...utama,
    jumlah: bulatJumlah(
      sama.reduce((total, i) => total + i.jumlah, 0) + input.jumlah,
    ),
    hargaSatuan: input.hargaSatuan,
    catatan: input.catatan?.trim() || catatanLama,
  };

  return daftar.flatMap((i) => {
    if (i.uid === utama.uid) return [gabungan];
    return i.produkId === input.produkId ? [] : [i];
  });
}

export type BarisKeranjang = { item: ItemKeranjang; produk: Produk };

export const stokHabis = (produk: Produk) =>
  produk.stok != null && produk.stok <= 0;

// Pasangkan item keranjang dengan produknya. Stok dari server lebih baru daripada cache katalog.
export function barisDenganProduk(
  daftar: readonly ItemKeranjang[],
  cari: (produkId: string) => Produk | undefined,
): BarisKeranjang[] {
  return daftar.flatMap((item) => {
    const katalog = cari(item.produkId);
    const server = item.server;
    if (!server) return katalog ? [{ item, produk: katalog }] : [];

    const dasar: Produk = katalog ?? {
      id: item.produkId,
      nama: server.nama,
      harga: item.hargaSatuan,
      satuan: server.satuan,
      beratBersihGram: server.beratGram || undefined,
    };
    return [{ item, produk: { ...dasar, stok: server.stok } }];
  });
}

export function hitungSubtotal(baris: readonly BarisKeranjang[]): number {
  return baris.reduce(
    (total, { item }) => total + Math.round(item.hargaSatuan * item.jumlah),
    0,
  );
}

export function hitungBeratGram(baris: readonly BarisKeranjang[]): number {
  return Math.round(
    baris.reduce(
      (total, { item, produk }) =>
        total + (produk.beratBersihGram ?? 0) * item.jumlah,
      0,
    ),
  );
}
// 1.0 -> "1", 12.5 -> "12.5"
export function formatKg(kg: number): string {
  const teks = kg.toFixed(1);
  return teks.endsWith(".0") ? teks.slice(0, -2) : teks;
}

export function formatBerat(gram: number): string {
  return gram >= 1000 ? `${formatKg(gram / 1000)} kg` : `${gram} g`;
}

// Tarif ongkir menurut jarak. Jarak belum diketahui / melebihi semua tingkatan -> tingkatan terakhir.
export function cariTarifOngkir(jarakKm?: number): TarifOngkir {
  const tarif =
    jarakKm === undefined
      ? undefined
      : TARIF_ONGKIR.find((t) => jarakKm <= t.sampaiKm);
  return tarif ?? TARIF_ONGKIR[TARIF_ONGKIR.length - 1];
}

export type Tagihan = { subtotal: number; ongkir: number; total: number };

// ongkir = null untuk "Ambil di Toko" (tanpa ongkir)
export function hitungTagihan(
  subtotal: number,
  ongkir: TarifOngkir | null,
): Tagihan {
  const biayaOngkir = ongkir?.tarif ?? 0;
  return { subtotal, ongkir: biayaOngkir, total: subtotal + biayaOngkir };
}
