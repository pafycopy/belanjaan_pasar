import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useAlamat } from "@/context/alamat";
import { useKatalog } from "@/context/katalog";
import { useSesi } from "@/context/sesi";
import { ApiError } from "@/services/api";
import { katalogStore } from "@/services/katalogstore";
import {
  IsiKeranjang,
  keranjangApi,
  KeranjangPasarLain,
} from "@/services/keranjangapi";
import { ItemKeranjang, ItemKeranjangInput } from "@/types/keranjang";
import { barisDenganProduk } from "@/utils/keranjang";
import { cariProduk } from "@/utils/produk";
import { popup } from "@/components/ui/popup";

type KeranjangContextValue = {
  item: ItemKeranjang[];
  pasarLain: KeranjangPasarLain[];
  jumlahBaris: number;
  jumlahItem: number;
  subtotal: number;
  memuat: boolean;
  muatUlang: () => Promise<void>;
  tambah: (input: ItemKeranjangInput) => Promise<boolean>; // false = ditolak
  ubahJumlah: (uid: string, jumlah: number) => Promise<void>;
  hapus: (uid: string) => Promise<void>;
  hapusBanyak: (uids: readonly string[]) => Promise<void>;
  kosongkan: () => Promise<void>;
  ubahCatatan: (uid: string, catatan: string) => Promise<void>;
};

const KeranjangContext = createContext<KeranjangContextValue | null>(null);

const ITEM_KOSONG: ItemKeranjang[] = [];
const PASAR_KOSONG: KeranjangPasarLain[] = [];

function peringatkan(error: unknown) {
  popup.alert(
    "Keranjang",
    error instanceof ApiError ? error.message : "Terjadi kesalahan. Coba lagi.",
    undefined,
    { jenis: "peringatan" },
  );
}

export function KeranjangProvider({ children }: { children: ReactNode }) {
  const { masuk, memuat: sesiMemuat } = useSesi();
  const { terpilih } = useAlamat();
  const { pasar } = useKatalog();

  // Pasar keranjang = pasar alamat terpilih. Tamu tidak punya keranjang.
  const pasarId = masuk ? (terpilih?.pasarId ?? pasar?.id) : undefined;

  const [isi, setIsi] = useState<(IsiKeranjang & { pasarId: number }) | null>(
    null,
  );
  const [sudahDicoba, setSudahDicoba] = useState<number>();
  const pasarRef = useRef(pasarId);
  pasarRef.current = pasarId;
  const urutan = useRef(0); // supaya respons lama tidak menimpa yang baru
  const antrean = useRef<Promise<unknown>>(Promise.resolve());
  const tertunda = useRef(0);

  // Hitung ulang saat data katalog berubah
  useSyncExternalStore(katalogStore.subscribe, katalogStore.versi);

  const muat = useCallback(async () => {
    const id = pasarRef.current;
    if (id === undefined) return;
    const nomor = ++urutan.current;
    const data = await keranjangApi.ambil(id);
    if (nomor === urutan.current && id === pasarRef.current) {
      setIsi({ ...data, pasarId: id });
    }
  }, []);

  useEffect(() => {
    if (pasarId === undefined) {
      setIsi(null);
      setSudahDicoba(undefined);
      return;
    }
    muat()
      .catch(peringatkan)
      .finally(() => setSudahDicoba(pasarId));
  }, [pasarId, muat]);

  // Perubahan dikirim berurutan; keranjang dimuat ulang setelah antrean habis
  const antre = <T,>(tugas: () => Promise<T>): Promise<T> => {
    tertunda.current += 1;
    const hasil = antrean.current.then(tugas);
    antrean.current = hasil
      .catch(() => {})
      .then(async () => {
        tertunda.current -= 1;
        if (tertunda.current === 0) await muat().catch(() => {});
      });
    return hasil;
  };

  // Tampilan diubah dulu supaya tombol terasa cepat
  const ubahLokal = (ubah: (daftar: ItemKeranjang[]) => ItemKeranjang[]) => {
    urutan.current += 1; // abaikan respons muat yang sedang berjalan
    setIsi((lama) => (lama ? { ...lama, item: ubah(lama.item) } : lama));
  };

  const tambah = async (input: ItemKeranjangInput) => {
    if (!masuk) {
      popup.alert("Masuk dulu", "Silakan masuk untuk menambah ke keranjang.");
      return false;
    }
    try {
      await antre(() => keranjangApi.tambah(input));
      return true;
    } catch (error) {
      const ditolak =
        error instanceof ApiError &&
        (error.kode === "STOCK_NOT_ENOUGH" ||
          error.kode === "DUPLICATE_REQUEST");
      if (!ditolak) throw error;
      peringatkan(error);
      return false;
    }
  };

  const hapusBanyak = async (uids: readonly string[]) => {
    ubahLokal((daftar) => daftar.filter((i) => !uids.includes(i.uid)));
    await antre(() => Promise.all(uids.map(keranjangApi.hapus))).catch(
      peringatkan,
    );
  };

  const hapus = (uid: string) => hapusBanyak([uid]);

  const ubahJumlah = async (uid: string, jumlah: number) => {
    if (jumlah <= 0) return hapus(uid);
    ubahLokal((daftar) =>
      daftar.map((i) => (i.uid === uid ? { ...i, jumlah } : i)),
    );
    await antre(() => keranjangApi.ubah(uid, { jumlah })).catch(peringatkan);
  };

  const ubahCatatan = async (uid: string, catatan: string) => {
    ubahLokal((daftar) =>
      daftar.map((i) =>
        i.uid === uid ? { ...i, catatan: catatan.trim() || undefined } : i,
      ),
    );
    await antre(() => keranjangApi.ubah(uid, { catatan })).catch(peringatkan);
  };

  const cocok = isi !== null && isi.pasarId === pasarId;
  const item = cocok ? isi.item : ITEM_KOSONG;
  const pasarLain = cocok ? isi.pasarLain : PASAR_KOSONG;
  const memuat =
    sesiMemuat || (pasarId !== undefined && !cocok && sudahDicoba !== pasarId);

  const kosongkan = () => hapusBanyak(item.map((i) => i.uid));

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
        pasarLain,
        jumlahBaris: baris.length,
        jumlahItem,
        subtotal,
        memuat,
        muatUlang: muat,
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