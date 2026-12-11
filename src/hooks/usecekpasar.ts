import { useEffect, useState } from "react";
import { ApiError } from "@/services/api";
import type { Koordinat } from "@/services/lokasi";
import { cekLokasi, HasilCekLokasi } from "@/services/lokasiservice";

type Opsi = {
  // Pasar yang diutamakan bila masih melayani titik ini (mis. pasar alamat lama / pilihan sebelumnya)
  pilihanAwal?: number | null;
  // Lebih dari satu pasar dan belum ada pilihan: otomatis pilih yang terdekat
  terdekatBilaBelumPilih?: boolean;
};

/**
 * Tanya backend pasar mana yang melayani titik pin (jarak tempuh, bukan garis lurus).
 * Logika yang sama dengan layar lokasi-awal, dipakai bersama oleh layar pinpoint dan detail alamat.
 */
export function useCekPasar(titik: Koordinat, opsi: Opsi = {}) {
  const [hasil, setHasil] = useState<HasilCekLokasi | null>(null);
  const [memeriksa, setMemeriksa] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [pasarId, setPasarId] = useState<number | null>(null);

  useEffect(() => {
    const pembatal = new AbortController();
    setMemeriksa(true);
    setGalat(null);

    // Tunggu 0,5 detik setelah pin berhenti supaya tidak spam backend
    const timer = setTimeout(() => {
      cekLokasi(titik, pembatal.signal)
        .then((h) => {
          setHasil(h);
          const ada = (id?: number | null) =>
            id != null && h.pasar.some((p) => p.id === id);
          setPasarId((lama) => {
            if (h.pasarOtomatisId != null) return h.pasarOtomatisId;
            if (ada(lama)) return lama;
            if (ada(opsi.pilihanAwal)) return opsi.pilihanAwal ?? null;
            return opsi.terdekatBilaBelumPilih ? (h.pasar[0]?.id ?? null) : null;
          });
        })
        .catch((error: unknown) => {
          if (pembatal.signal.aborted) return;
          setHasil(null);
          setPasarId(null);
          setGalat(
            error instanceof ApiError
              ? error.message
              : "Lokasi belum bisa diperiksa.",
          );
        })
        .finally(() => {
          if (!pembatal.signal.aborted) setMemeriksa(false);
        });
    }, 500);

    return () => {
      clearTimeout(timer);
      pembatal.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titik.latitude, titik.longitude]);

  const dipilih = hasil?.pasar.find((p) => p.id === pasarId) ?? null;
  // Boleh lanjut hanya bila titik di dalam jangkauan dan satu pasar sudah terpilih
  const bisaLanjut = !memeriksa && !!hasil?.dalamJangkauan && !!dipilih;

  return { hasil, memeriksa, galat, pasarId, setPasarId, dipilih, bisaLanjut };
}

export type CekPasar = ReturnType<typeof useCekPasar>;
