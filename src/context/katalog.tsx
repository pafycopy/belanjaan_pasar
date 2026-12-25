import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useAlamat } from "@/context/alamat";
import { KATEGORI_PRODUK_SEMUA } from "@/data/produk";
import { ApiError } from "@/services/api";
import type {
  ChipKategori,
  PasarKatalog,
  ProdukKatalog,
} from "@/services/katalogmapper";
import { katalogStore } from "@/services/katalogstore";
import { produkRepository, type Katalog } from "@/services/produkrepository";

type StatusKatalog = "memuat" | "siap" | "galat";

const LOKASI_CADANGAN = { latitude: -6.226652, longitude: 106.7520101 };

type KatalogContextValue = {
  produk: ProdukKatalog[]; // produk pasar terdekat dari alamat terpilih
  kategori: readonly ChipKategori[]; // chip kategori, "Semua" paling depan
  pasar: PasarKatalog | null;
  status: StatusKatalog;
  pesanGalat: string | null;
  semua: readonly ProdukKatalog[]; // semua produk yang pernah dilihat app (untuk favorit, dll.)
  versi: number; // naik tiap penyimpan produk berubah
  muatUlang: () => void;
  /** Ambil detail satu produk (deskripsi, batas promo) dan simpan. Melempar ApiError bila gagal. */
  muatDetail: (id: string) => Promise<ProdukKatalog>;
  segarkan: () => Promise<void>;
};

const KatalogContext = createContext<KatalogContextValue | null>(null);

export function KatalogProvider({ children }: { children: ReactNode }) {
  const { terpilih, memuat: memuatAlamat } = useAlamat();
  const versi = useSyncExternalStore(
    katalogStore.subscribe,
    katalogStore.versi,
  );

  const semua = useSyncExternalStore(
    katalogStore.subscribe,
    katalogStore.semua,
  );

  const [hidrasi, setHidrasi] = useState(false);
  const [katalog, setKatalog] = useState<Katalog | null>(null);
  const [status, setStatus] = useState<StatusKatalog>("memuat");
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);

  // Alamat terpilih menentukan pasar terdekat; tanpa alamat dipakai titik pasar acuan.
  const latitude = terpilih?.latitude ?? LOKASI_CADANGAN.latitude;
  const longitude = terpilih?.longitude ?? LOKASI_CADANGAN.longitude;
  const pasarId = terpilih?.pasarId;

  // 1) Muat cache dari HP dulu, supaya keranjang / favorit langsung bisa mencari produknya.
  useEffect(() => {
    let aktif = true;
    produkRepository
      .bacaCache()
      .then((cache) => {
        if (!aktif || !cache) return;
        katalogStore.isi(cache.produk);
        setKatalog(cache);
      })
      .finally(() => {
        if (aktif) setHidrasi(true);
      });
    return () => {
      aktif = false;
    };
  }, []);

  // 2) Ambil data terbaru dari API (ulang bila alamat berganti atau diminta ulang).
  useEffect(() => {
    if (!hidrasi || memuatAlamat) return;
    const pembatal = new AbortController();
    setStatus("memuat");

    produkRepository
      .muatKatalog({ latitude, longitude, pasarId }, pembatal.signal)
      .then((baru) => {
        katalogStore.isi(baru.produk);
        setKatalog(baru);
        setPesanGalat(null);
        setStatus("siap");
        void produkRepository.simpanCache(baru).catch(() => {});
      })
      .catch((error: unknown) => {
        if (pembatal.signal.aborted) return;
        if (__DEV__) console.warn("[Katalog] gagal memuat:", error);
        setPesanGalat(
          error instanceof ApiError
            ? error.message
            : "Produk belum bisa dimuat.",
        );
        setStatus("galat");
      });

    return () => pembatal.abort();
  }, [hidrasi, memuatAlamat, latitude, longitude, pasarId, percobaan]);

  const muatUlang = useCallback(() => setPercobaan((n) => n + 1), []);
  const segarkan = useCallback(async () => {
    const baru = await produkRepository.muatKatalog({
      latitude,
      longitude,
      pasarId,
    });
    katalogStore.isi(baru.produk);
    setKatalog(baru);
    setPesanGalat(null);
    setStatus("siap");
    void produkRepository.simpanCache(baru).catch(() => {});
  }, [latitude, longitude, pasarId]);

  const muatDetail = useCallback(async (id: string) => {
    const detail = await produkRepository.muatDetail(id);
    katalogStore.isi([detail]);
    return detail;
  }, []);

  const kategori = useMemo<readonly ChipKategori[]>(
    () => [
      { id: KATEGORI_PRODUK_SEMUA, label: "Semua" },
      ...(katalog?.kategori ?? []),
    ],
    [katalog],
  );

  const nilai = useMemo<KatalogContextValue>(
    () => ({
      produk: katalog?.produk ?? [],
      kategori,
      pasar: katalog?.pasar ?? null,
      status,
      pesanGalat,
      semua,
      versi,
      muatUlang,
      segarkan,
      muatDetail,
    }),
    [
      katalog,
      kategori,
      status,
      pesanGalat,
      semua,
      versi,
      muatUlang,
      segarkan,
      muatDetail,
    ],
  );

  // Tunggu cache terbaca (sekejap) agar layar yang memakai cariProduk() tidak mulai dengan katalog kosong.
  if (!hidrasi) return null;

  return (
    <KatalogContext.Provider value={nilai}>{children}</KatalogContext.Provider>
  );
}

export function useKatalog() {
  const ctx = useContext(KatalogContext);
  if (!ctx)
    throw new Error("useKatalog harus dipakai di dalam KatalogProvider");
  return ctx;
}
