import { useEffect, useState } from "react";

export type SisaWaktu = {
  habis: boolean;
  hari: number;
  jam: number;
  menit: number;
  detik: number;
};

/** Hitung mundur ke waktu `akhirIso`. Mengembalikan null bila tidak ada waktu akhir. Diperbarui tiap detik. */
export function useHitungMundur(akhirIso?: string): SisaWaktu | null {
  const akhir = akhirIso ? new Date(akhirIso).getTime() : NaN;
  const ada = Number.isFinite(akhir);
  const [sekarang, setSekarang] = useState(Date.now());

  useEffect(() => {
    if (!ada) return;
    setSekarang(Date.now());
    const timer = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ada, akhir]);

  if (!ada) return null;

  const sisa = akhir - sekarang;
  if (sisa <= 0) return { habis: true, hari: 0, jam: 0, menit: 0, detik: 0 };

  const totalDetik = Math.floor(sisa / 1000);
  return {
    habis: false,
    hari: Math.floor(totalDetik / 86400),
    jam: Math.floor((totalDetik % 86400) / 3600),
    menit: Math.floor((totalDetik % 3600) / 60),
    detik: totalDetik % 60,
  };
}

/** "2 hari 5 jam lagi" bila masih lebih dari sehari, selain itu "05:12:09". */
export function formatSisaWaktu(s: SisaWaktu): string {
  if (s.hari >= 1) return `${s.hari} hari ${s.jam} jam lagi`;
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${dua(s.jam)}:${dua(s.menit)}:${dua(s.detik)}`;
}