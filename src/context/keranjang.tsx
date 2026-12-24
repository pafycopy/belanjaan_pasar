import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { katalogStore } from "@/services/katalogstore";
import { keranjangRepository as repo } from "@/services/keranjangrepository";
import { ItemKeranjang, ItemKeranjangInput } from "@/types/keranjang";
import { barisDenganProduk } from "@/utils/keranjang";
import { cariProduk } from "@/utils/produk";
import { popup } from "@/components/ui/popup";
import { bulatJumlah, formatJumlah } from "@/utils/angka";

type KeranjangContextValue = {
  item: ItemKeranjang[];
  jumlahBaris: number;
  jumlahItem: number;
  subtotal: number;
  memuat: boolean;
  tambah: (input: ItemKeranjangInput) => Promise<boolean>; // false = ditolak karena berat
  ubahJumlah: (uid: string, jumlah: number) => Promise<void>;
  hapus: (uid: string) => Promise<void>;
  hapusBanyak: (uids: readonly string[]) => Promise<void>;
  kosongkan: () => Promise<void>;
  ubahCatatan: (uid: string, catatan: string) => Promise<void>;
};

const KeranjangContext = createContext<KeranjangContextValue | null>(null);

function cukupStok(produkId: string, totalDiminta: number): boolean {
  const produk = cariProduk(produkId);
  if (!produk || produk.stok === undefined || totalDiminta <= produk.stok)
    return true;

  const sisa = produk.stok;
  popup.alert(
    "Stok tidak cukup",
    sisa > 0
      ? `Stok ${produk.nama} hanya ${formatJumlah(sisa)}, sudah termasuk yang ada di keranjang.`
      : `Stok ${produk.nama} sedang habis.`,
    undefined,
    { jenis: "peringatan" },
  );
  return false;
}

const jumlahProduk = (daftar: ItemKeranjang[], produkId: string) =>
  bulatJumlah(daftar.filter((i) => i.produkId === produkId).reduce((total, i) => total + i.jumlah, 0));

export function KeranjangProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<ItemKeranjang[]>([]);
  const [memuat, setMemuat] = useState(true);

  // Hitung ulang saat data katalog berubah
  useSyncExternalStore(katalogStore.subscribe, katalogStore.versi);

  useEffect(() => {
    let aktif = true;
    (async () => {
      try {
        const semua = await repo.ambilSemua();
        if (aktif) setItem(semua);
      } finally {
        if (aktif) setMemuat(false);
      }
    })();
    return () => {
      aktif = false;
    };
  }, []);

  const tambah = async (input: ItemKeranjangInput) => {
    const daftar = await repo.ambilSemua();
    const total = jumlahProduk(daftar, input.produkId) + input.jumlah;
    if (!cukupStok(input.produkId, total)) return false;
    setItem(await repo.tambah(input));
    return true;
  };

  const ubahJumlah = async (uid: string, jumlah: number) => {
    const daftar = await repo.ambilSemua();
    const lama = daftar.find((i) => i.uid === uid);
    if (lama && jumlah > lama.jumlah) {
      const total = jumlahProduk(daftar, lama.produkId) - lama.jumlah + jumlah;
      if (!cukupStok(lama.produkId, total)) return;
    }
    setItem(await repo.ubahJumlah(uid, jumlah));
  };

  const ubahCatatan = async (uid: string, catatan: string) => {
    setItem(await repo.ubahCatatan(uid, catatan));
  };
  const hapus = async (uid: string) => {
    setItem(await repo.hapus(uid));
  };

  const hapusBanyak = async (uids: readonly string[]) => {
    setItem(await repo.hapusBanyak(uids));
  };

  const kosongkan = async () => {
    setItem(await repo.kosongkan());
  };

  const baris = barisDenganProduk(item, cariProduk);
  const jumlahItem = baris.reduce((total, b) => total + b.item.jumlah, 0);
  const subtotal = baris.reduce(
    (total, b) => total + b.item.hargaSatuan * b.item.jumlah,
    0,
  );

  return (
    <KeranjangContext.Provider
      value={{
        item,
        jumlahBaris: baris.length,
        jumlahItem,
        subtotal,
        memuat,
        tambah,
        ubahJumlah,
        hapus,
        hapusBanyak,
        kosongkan,
        ubahCatatan,
      }}
    >
      {children}
    </KeranjangContext.Provider>
  );
}

export function useKeranjang() {
  const ctx = useContext(KeranjangContext);
  if (!ctx)
    throw new Error("useKeranjang harus dipakai di dalam KeranjangProvider");
  return ctx;
}
