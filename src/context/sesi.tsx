import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { kirimJson, setTokenApi } from "@/services/api";
import { sesiRepository } from "@/services/sesirepository";

type SesiContextValue = {
  masuk: boolean;
  memuat: boolean;
  /** Simpan token login (setelah login / OTP benar). Belum menjadikan sesi "masuk". */
  simpanToken: (token: string) => Promise<void>;
  /** true = sesi aktif. false = keluar: token dibatalkan di server (bila bisa) lalu dihapus dari HP. */
  setMasuk: (nilai: boolean) => Promise<void>;
};

const SesiContext = createContext<SesiContextValue | null>(null);

export function SesiProvider({ children }: { children: ReactNode }) {
  const [masuk, setMasukState] = useState(false);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;
    sesiRepository
      .ambil()
      .then((s) => {
        if (!aktif) return;
        setTokenApi(s.token);
        setMasukState(s.masuk);
      })
      .finally(() => aktif && setMemuat(false));
    return () => {
      aktif = false;
    };
  }, []);

  const simpanToken = async (token: string) => {
    setTokenApi(token);
    await sesiRepository.simpanToken(token).catch(() => {});
  };

  const setMasuk = async (nilai: boolean) => {
    if (nilai) {
      setMasukState(true);
      await sesiRepository.simpanMasuk(true).catch(() => {});
      return;
    }
    // Keluar: batalkan token di server (kalau gagal, tetap hapus di HP), lalu bersihkan.
    await kirimJson("/api/customer/logout").catch(() => {});
    setTokenApi(null);
    setMasukState(false);
    await Promise.all([
      sesiRepository.simpanMasuk(false).catch(() => {}),
      sesiRepository.simpanToken(null).catch(() => {}),
    ]);
  };

  return (
    <SesiContext.Provider value={{ masuk, memuat, simpanToken, setMasuk }}>
      {children}
    </SesiContext.Provider>
  );
}

export function useSesi() {
  const ctx = useContext(SesiContext);
  if (!ctx) throw new Error("useSesi harus dipakai di dalam SesiProvider");
  return ctx;
}