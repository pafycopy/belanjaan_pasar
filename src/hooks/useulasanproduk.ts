import { useCallback, useEffect, useRef, useState } from "react";
import { ambilUlasan } from "@/services/ulasanrepository";
import type { RingkasanUlasan, UlasanProduk } from "@/types/ulasan";

type Opsi = {
  perHalaman?: number; // detail produk: 3, layar semua ulasan: 10
  bintang?: number; // filter bintang, kosong = semua
};

/**
 * Memuat ulasan satu produk dari backend.
 * Berganti produk, jumlah per halaman, atau filter bintang otomatis memuat ulang dari halaman 1.
 */
export function useUlasanProduk(produkId: string, { perHalaman = 10, bintang }: Opsi = {}) {
  const [ulasan, setUlasan] = useState<UlasanProduk[]>([]);
  const [ringkasan, setRingkasan] = useState<RingkasanUlasan | null>(null);
  const [halaman, setHalaman] = useState(0);
  const [adaBerikutnya, setAdaBerikutnya] = useState(false);
  const [memuat, setMemuat] = useState(true);
  const [memuatLagi, setMemuatLagi] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [versi, setVersi] = useState(0); // dinaikkan untuk memaksa muat ulang
  const sedangMuatLagi = useRef(false);

  useEffect(() => {
    const pembatal = new AbortController();
    setMemuat(true);
    setGalat(null);

    ambilUlasan(produkId, { halaman: 1, perHalaman, bintang }, pembatal.signal)
      .then((hasil) => {
        setUlasan(hasil.ulasan);
        setRingkasan(hasil.ringkasan);
        setHalaman(hasil.halaman);
        setAdaBerikutnya(hasil.adaBerikutnya);
      })
      .catch((error: unknown) => {
        if (pembatal.signal.aborted) return;
        setGalat(error instanceof Error ? error.message : "Ulasan belum bisa dimuat.");
      })
      .finally(() => {
        if (!pembatal.signal.aborted) setMemuat(false);
      });

    return () => pembatal.abort();
  }, [produkId, perHalaman, bintang, versi]);

  // Dipakai layar "semua ulasan" saat daftar mentok di bawah (infinite scroll).
  const muatLagi = useCallback(async () => {
    if (!adaBerikutnya || memuat || sedangMuatLagi.current) return;
    sedangMuatLagi.current = true;
    setMemuatLagi(true);
    try {
      const hasil = await ambilUlasan(produkId, { halaman: halaman + 1, perHalaman, bintang });
      setUlasan((lama) => [...lama, ...hasil.ulasan]);
      setHalaman(hasil.halaman);
      setAdaBerikutnya(hasil.adaBerikutnya);
    } catch {
      // Gagal muat halaman berikutnya: biarkan daftar yang sudah ada, user bisa scroll lagi untuk mencoba.
    } finally {
      sedangMuatLagi.current = false;
      setMemuatLagi(false);
    }
  }, [adaBerikutnya, memuat, produkId, halaman, perHalaman, bintang]);

  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { ulasan, ringkasan, memuat, memuatLagi, galat, adaBerikutnya, muatLagi, muatUlang };
}