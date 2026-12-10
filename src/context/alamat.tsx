import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Alamat, AlamatInput } from "@/types/alamat";
import { alamatRepository as repo } from "@/services/alamatrepository";
import { useSesi } from "@/context/sesi";

// Tipe tetap bisa diimpor dari sini seperti sebelumnya
export type { Alamat, AlamatInput } from "@/types/alamat";

type AlamatContextValue = {
  daftar: Alamat[];
  terpilihId: string | null;
  terpilih: Alamat | null;
  memuat: boolean;
  pilih: (id: string) => void;
  hapus: (id: string) => void;
  // Tanpa id = tambah baru (otomatis jadi alamat terpilih). Dengan id = perbarui.
  simpan: (data: AlamatInput, id?: string) => Promise<Alamat>;
  // Ambil ulang dari server, mis. tepat setelah login (saat sesi belum ditandai masuk).
  muatUlang: () => Promise<Alamat[]>;
};

const AlamatContext = createContext<AlamatContextValue | null>(null);

// Alamat terpilih = alamat utama di server; bila belum ada yang utama, yang pertama.
const idUtama = (semua: Alamat[]) =>
  semua.find((a) => a.isUtama)?.id ?? semua[0]?.id ?? null;

export function AlamatProvider({ children }: { children: ReactNode }) {
  const { masuk, memuat: sesiMemuat } = useSesi();
  const [daftar, setDaftar] = useState<Alamat[]>([]);
  const [terpilihId, setTerpilihId] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(true);

  const muatUlang = useCallback(async () => {
    const semua = await repo.ambilSemua();
    setDaftar(semua);
    setTerpilihId(idUtama(semua));
    return semua;
  }, []);

  // Alamat milik akun: dimuat saat sesi aktif, dikosongkan saat keluar
  useEffect(() => {
    if (sesiMemuat) return;
    if (!masuk) {
      setDaftar([]);
      setTerpilihId(null);
      setMemuat(false);
      return;
    }
    let aktif = true;
    setMemuat(true);
    muatUlang()
      .catch(() => {})
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [sesiMemuat, masuk, muatUlang]);

  // Bila permintaan ke server gagal, ambil ulang supaya tampilan kembali sama dengan server
  const pulihkan = () => void muatUlang().catch(() => {});

  const pilih = (id: string) => {
    setTerpilihId(id);
    setDaftar((list) => list.map((a) => ({ ...a, isUtama: a.id === id })));
    void repo.jadikanUtama(id).catch(pulihkan);
  };

  const hapus = (id: string) => {
    const sisa = daftar.filter((a) => a.id !== id);
    // Yang dihapus sedang terpilih: pindah ke alamat pertama yang tersisa (sama dengan aturan server)
    const baruTerpilih = terpilihId === id ? (sisa[0]?.id ?? null) : terpilihId;
    setDaftar(sisa.map((a) => ({ ...a, isUtama: a.id === baruTerpilih })));
    setTerpilihId(baruTerpilih);
    void repo.hapus(id).catch(pulihkan);
  };

  const simpan = async (data: AlamatInput, id?: string) => {
    if (id) {
      const baru = await repo.perbarui(id, data);
      setDaftar((list) => list.map((a) => (a.id === id ? baru : a)));
      return baru;
    }
    const baru = await repo.buat({ ...data, isUtama: true });
    setDaftar((list) => [...list.map((a) => ({ ...a, isUtama: false })), baru]);
    setTerpilihId(baru.id);
    return baru;
  };

  const terpilih = daftar.find((a) => a.id === terpilihId) ?? null;

  return (
    <AlamatContext.Provider
      value={{
        daftar,
        terpilihId,
        terpilih,
        memuat,
        pilih,
        hapus,
        simpan,
        muatUlang,
      }}
    >
      {children}
    </AlamatContext.Provider>
  );
}

export function useAlamat() {
  const ctx = useContext(AlamatContext);
  if (!ctx) throw new Error("useAlamat harus dipakai di dalam AlamatProvider");
  return ctx;
}
