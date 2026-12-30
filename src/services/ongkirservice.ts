import { useEffect, useState } from "react";
import { TarifOngkir } from "@/data/keranjang";
import { ApiError, kirimJson } from "@/services/api";
import { Alamat } from "@/types/alamat";
import { BarisKeranjang } from "@/utils/keranjang";

type Jawaban = {
  billed_distance_km: number;
  base_distance_km: number;
  weight_fee: number;
  total_fee: number;
};

type Hasil = { kunci: string; tarif: TarifOngkir | null; galat?: string };

// Ongkir dihitung server, diulang tiap alamat atau isi belanjaan berubah
export function useOngkir(alamat: Alamat | null, baris: readonly BarisKeranjang[]) {
  const isi = baris.map(({ item }) => `${item.produkId}:${item.jumlah}`).join(",");
  const kunci = alamat && isi ? `${alamat.id}|${alamat.jarakKm}|${isi}` : "";
  const [hasil, setHasil] = useState<Hasil>();

  useEffect(() => {
    if (!kunci) return;
    let aktif = true;
    const [alamatId, , daftar] = kunci.split("|");

    kirimJson<{ data: Jawaban }>("/api/customer/checkout/shipping", {
      address_id: Number(alamatId),
      items: daftar.split(",").map((teks) => {
        const [id, jumlah] = teks.split(":");
        return { market_product_id: Number(id), quantity: Number(jumlah) };
      }),
    })
      .then(({ data }) => {
        if (!aktif) return;
        const km = data.billed_distance_km;
        const label =
          km <= data.base_distance_km
            ? `Radius 1\u2013${data.base_distance_km} km`
            : `Radius ${km - 1}\u2013${km} km`;
        setHasil({
          kunci,
          tarif: { sampaiKm: km, label, tarif: data.total_fee, biayaBerat: data.weight_fee },
        });
      })
      .catch((error) => {
        if (!aktif) return;
        setHasil({
          kunci,
          tarif: null,
          galat: error instanceof ApiError ? error.message : "Ongkir gagal dihitung.",
        });
      });

    return () => {
      aktif = false;
    };
  }, [kunci]);

  const cocok = hasil?.kunci === kunci;
  return {
    tarif: cocok ? hasil.tarif : null,
    galat: cocok ? hasil.galat : undefined,
    memuat: kunci !== "" && !cocok,
  };
}