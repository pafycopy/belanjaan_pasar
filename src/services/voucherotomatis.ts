import { useEffect, useState } from "react";
import { kirimJson } from "@/services/api";
import { BarisKeranjang } from "@/utils/keranjang";

export type VoucherTerpilih = { nama: string; potongan: number };

export type VoucherOtomatis = {
  belanja?: VoucherTerpilih;
  ongkir?: VoucherTerpilih;
};

type VoucherApi = { name: string; discount: number } | null;

const KOSONG: VoucherOtomatis = {};

const dariApi = (v: VoucherApi) => (v ? { nama: v.name, potongan: v.discount } : undefined);

// Voucher terbaik untuk produk terpilih; dihitung ulang tiap produk, jumlah, atau ongkir berubah
export function useVoucherOtomatis(baris: readonly BarisKeranjang[], ongkir: number) {
  const isi = baris.map(({ item }) => `${item.produkId}:${item.jumlah}`).join(",");
  const kunci = isi ? `${isi}|${ongkir}` : "";
  const [hasil, setHasil] = useState<{ kunci: string; voucher: VoucherOtomatis }>();

  useEffect(() => {
    if (!kunci) return;
    let aktif = true;
    const [daftar, biaya] = kunci.split("|");

    kirimJson<{ data: { subtotal: VoucherApi; delivery_fee: VoucherApi } }>(
      "/api/customer/checkout/voucher",
      {
        items: daftar.split(",").map((teks) => {
          const [id, jumlah] = teks.split(":");
          return { market_product_id: Number(id), quantity: Number(jumlah) };
        }),
        delivery_fee: Number(biaya),
      },
    )
      .then(({ data }) => {
        if (aktif) {
          setHasil({ kunci, voucher: { belanja: dariApi(data.subtotal), ongkir: dariApi(data.delivery_fee) } });
        }
      })
      .catch(() => {
        if (aktif) setHasil({ kunci, voucher: KOSONG });
      });

    return () => {
      aktif = false;
    };
  }, [kunci]);

  const cocok = hasil?.kunci === kunci;
  return { voucher: cocok ? hasil.voucher : KOSONG, memuat: kunci !== "" && !cocok };
}