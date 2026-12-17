import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname } from "expo-router";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { AppState } from "react-native";
import { useFavorit } from "@/context/favorit";
import { useNgebelanjain } from "@/context/ngebelanjain";
import { usePesanan } from "@/context/pesanan";
import { usePoin } from "@/context/poin";
import { useSesi } from "@/context/sesi";
import { useVoucher } from "@/context/voucher";
import { transaksiRepository } from "@/services/transaksirepository";

type Kategori = "pesanan" | "ngebelanjain" | "favorit" | "voucher" | "riwayat";
export type Badge = Record<Kategori | "poin", boolean>;

const KUNCI = "belanjaan_pasar:badge_dilihat:v1";
const RUTE: Record<Kategori, string> = {
  pesanan: "/pesanan",
  ngebelanjain: "/ngebelanjain",
  favorit: "/favorit",
  voucher: "/voucher",
  riwayat: "/riwayat",
};

const KOSONG: Badge = {
  pesanan: false, ngebelanjain: false, favorit: false,
  voucher: false, riwayat: false, poin: false,
};

const BadgeContext = createContext<Badge>(KOSONG);

export function BadgeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { masuk } = useSesi();
  const { pesanan } = usePesanan();
  const { pesanan: ngebelanjain } = useNgebelanjain();
  const { idServer } = useFavorit();
  const { katalog, muatUlang: muatVoucher } = useVoucher();
  const { status, muatUlang: muatPoin } = usePoin();

  const [riwayat, setRiwayat] = useState<string[]>([]);
  const [dilihat, setDilihat] = useState<Partial<Record<Kategori, string[]>> | null>(null);

  // Status ikut jadi bagian kunci, jadi perubahan status juga memunculkan badge
  const data: Record<Kategori, string[]> = {
    pesanan: pesanan.map((p) => `${p.invoice}:${p.status}`),
    ngebelanjain: ngebelanjain.map((p) => `${p.nomor}:${p.status}`),
    favorit: idServer.map(String),
    voucher: katalog.map((v) => v.id),
    riwayat,
  };

  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then((raw) => setDilihat(raw ? JSON.parse(raw) : {}))
      .catch(() => setDilihat({}));
  }, []);

  useEffect(() => {
    transaksiRepository
      .ambilSemua()
      .then((d) => setRiwayat(d.map((t) => `${t.invoice}:${t.statusTransaksi}`)))
      .catch(() => {});
  }, [pathname]);

  // Cek voucher dan poin terbaru saat ke Beranda atau app dibuka lagi
  useEffect(() => {
    if (!masuk) return;
    const segarkan = () => {
      void muatVoucher().catch(() => {});
      void muatPoin().catch(() => {});
    };
    if (pathname === "/") segarkan();
    const langganan = AppState.addEventListener("change", (s) => {
      if (s === "active") segarkan();
    });
    return () => langganan.remove();
  }, [masuk, pathname, muatVoucher, muatPoin]);

  // Halaman sedang dibuka = isinya sudah dilihat
  const tanda = JSON.stringify(data);
  useEffect(() => {
    if (!dilihat) return;
    const k = (Object.keys(RUTE) as Kategori[]).find((x) => RUTE[x] === pathname);
    if (!k || data[k].length === 0) return;
    if (JSON.stringify(dilihat[k]) === JSON.stringify(data[k])) return;
    const baru = { ...dilihat, [k]: data[k] };
    setDilihat(baru);
    void AsyncStorage.setItem(KUNCI, JSON.stringify(baru)).catch(() => {});
  }, [pathname, tanda, dilihat]);

  const adaBaru = (k: Kategori) =>
    masuk && !!dilihat && data[k].some((x) => !dilihat[k]?.includes(x));

  const badge: Badge = {
    pesanan: adaBaru("pesanan"),
    ngebelanjain: adaBaru("ngebelanjain"),
    favorit: adaBaru("favorit"),
    voucher: adaBaru("voucher"),
    riwayat: adaBaru("riwayat"),
    poin: masuk && status.hari.length > 0 && status.fase === "bisa",
  };

  return <BadgeContext.Provider value={badge}>{children}</BadgeContext.Provider>;
}

export const useBadge = () => useContext(BadgeContext);