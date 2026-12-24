import { useKeranjang } from "@/context/keranjang";
import { TEKS } from "@/data/teks";
import { Produk } from "@/types/produk";
import { useRouter } from "expo-router";
import { popup } from "@/components/ui/popup";

const T = TEKS.produk.keranjang;

/**
 * Tambah 1 produk ke keranjang langsung dari daftar (tanpa membuka detail).
 */
export function useTambahCepat() {
  const router = useRouter();
  const { tambah } = useKeranjang();

  return async (produk: Produk) => {
    try {
      const berhasil = await tambah({
        produkId: produk.id,
        jumlah: 1,
        hargaSatuan: produk.harga,
      });
      if (!berhasil) return;
      popup.alert(T.berhasil.judul, T.berhasil.pesan(produk.nama, 1), [
        { text: T.berhasil.lanjut, style: "cancel" },
        { text: T.berhasil.lihat, onPress: () => router.push("/keranjang") },
      ]);
    } catch {
      popup.alert(T.gagal.judul, T.gagal.pesan);
    }
  };
}
