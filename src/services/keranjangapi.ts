import {
  ambilJson,
  ApiError,
  hapusJson,
  kirimJson,
  tambalJson,
} from "@/services/api";
import { ItemKeranjang, ItemKeranjangInput } from "@/types/keranjang";

/** Keranjang disimpan di server per akun, satu keranjang untuk tiap pasar. */

export type KeranjangPasarLain = {
  pasarId: number;
  pasarNama: string;
  jumlahProduk: number;
};

export type IsiKeranjang = {
  item: ItemKeranjang[];
  pasarLain: KeranjangPasarLain[];
};

type ItemApi = {
  cart_item_id: number;
  market_product_id: number;
  name: string;
  unit: string | null;
  weight_grams: number;
  price: number;
  quantity: number;
  note: string | null;
  stock: number;
  is_available: boolean;
};

type KeranjangApi = {
  data: {
    items: ItemApi[];
    other_carts: {
      market_id: number;
      market_name: string;
      item_count: number;
    }[];
  };
};

function dariApi(i: ItemApi): ItemKeranjang {
  return {
    uid: String(i.cart_item_id),
    produkId: String(i.market_product_id),
    jumlah: Number(i.quantity),
    hargaSatuan: Number(i.price),
    catatan: i.note ?? undefined,
    server: {
      nama: i.name,
      satuan: i.unit ?? undefined,
      beratGram: Number(i.weight_grams),
      stok: i.is_available ? Number(i.stock) : 0,
    },
  };
}

export const keranjangApi = {
  async ambil(pasarId: number): Promise<IsiKeranjang> {
    const res = await ambilJson<KeranjangApi>("/api/customer/cart", {
      market_id: pasarId,
    });
    return {
      item: res.data.items.map(dariApi),
      pasarLain: res.data.other_carts.map((c) => ({
        pasarId: c.market_id,
        pasarNama: c.market_name,
        jumlahProduk: c.item_count,
      })),
    };
  },

  // Pasar tidak perlu dikirim: server menentukannya dari produk
  async tambah(input: ItemKeranjangInput): Promise<void> {
    await kirimJson("/api/customer/cart/items", {
      market_product_id: Number(input.produkId),
      quantity: input.jumlah,
      note: input.catatan?.trim() || undefined,
    });
  },

  // Kolom yang undefined tidak dikirim. Catatan "" = hapus catatan.
  async ubah(
    uid: string,
    data: { jumlah?: number; catatan?: string },
  ): Promise<void> {
    await tambalJson(`/api/customer/cart/items/${uid}`, {
      quantity: data.jumlah,
      note: data.catatan?.trim(),
    });
  },

  async hapus(uid: string): Promise<void> {
    try {
      await hapusJson(`/api/customer/cart/items/${uid}`);
    } catch (error) {
      // 404 = sudah terhapus, anggap berhasil
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  },
};