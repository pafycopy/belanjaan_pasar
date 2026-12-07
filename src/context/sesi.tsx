import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { sesiRepository } from "@/services/sesirepository";

type SesiContextValue = {
  masuk: boolean;
  memuat: boolean;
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
      .then((v) => aktif && setMasukState(v))
      .finally(() => aktif && setMemuat(false));
    return () => {
      aktif = false;
    };
  }, []);

  const setMasuk = async (nilai: boolean) => {
    setMasukState(nilai);
    await sesiRepository.simpan(nilai).catch(() => {});
  };

  return <SesiContext.Provider value={{ masuk, memuat, setMasuk }}>{children}</SesiContext.Provider>;
}

export function useSesi() {
  const ctx = useContext(SesiContext);
  if (!ctx) throw new Error("useSesi harus dipakai di dalam SesiProvider");
  return ctx;
}
