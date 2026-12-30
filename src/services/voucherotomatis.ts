import { useEffect, useState, useSyncExternalStore } from "react";
import { kirimJson } from "@/services/api";
import { BarisKeranjang } from "@/utils/keranjang";

export type JenisPotongan = "belanja" | "ongkir";

export type OpsiVoucher = {
  id: string;
  jenis: JenisPotongan;
  nama: string;
  potongan: number; // 0 = belum memenuhi syarat
  alasan?: string;
};

export type VoucherOtomatis = { belanja?: OpsiVoucher; ongkir?: OpsiVoucher };

/* ---------- pilihan manual: dipakai bersama keranjang, checkout, dan halaman voucher ---------- */

// undefined = otomatis (terbesar), null = tidak pakai voucher
type Pilihan = { belanja?: string | null; ongkir?: string | null };

let pilihan: Pilihan = {};
const pendengar = new Set<() => void>();

function langganan(fn: () => void) {
  pendengar.add(fn);
  return () => {
    pendengar.delete(fn);
  };
}

export function pilihVoucher(jenis: JenisPotongan, id: string | null) {
  pilihan = { ...pilihan, [jenis]: id };
  pendengar.forEach((fn) => fn());
}

/* ---------- data dari server ---------- */

type OpsiApi = {
  user_voucher_id: number;
  name: string;
  applies_to: "subtotal" | "delivery_fee";
  discount: number;
  reason: string | null;
};

type Jawaban = { subtotal: OpsiApi | null; delivery_fee: OpsiApi | null; options: OpsiApi[] };

type Data = { otomatis: VoucherOtomatis; opsi: OpsiVoucher[] };

const KOSONG: Data = { otomatis: {}, opsi: [] };

const dariApi = (v: OpsiApi): OpsiVoucher => ({
  id: String(v.user_voucher_id),
  jenis: v.applies_to === "delivery_fee" ? "ongkir" : "belanja",
  nama: v.name,
  potongan: v.discount,
  alasan: v.reason ?? undefined,
});

// Dihitung ulang tiap produk, jumlah, atau ongkir berubah
export function useVoucherOtomatis(baris: readonly BarisKeranjang[], ongkir: number) {
  const isi = baris.map(({ item }) => `${item.produkId}:${item.jumlah}`).join(",");
  const kunci = isi ? `${isi}|${ongkir}` : "";
  const [hasil, setHasil] = useState<{ kunci: string; data: Data }>();
  const manual = useSyncExternalStore(langganan, () => pilihan);

  useEffect(() => {
    if (!kunci) return;
    let aktif = true;
    const [daftar, biaya] = kunci.split("|");

    kirimJson<{ data: Jawaban }>("/api/customer/checkout/voucher", {
      items: daftar.split(",").map((teks) => {
        const [id, jumlah] = teks.split(":");
        return { market_product_id: Number(id), quantity: Number(jumlah) };
      }),
      delivery_fee: Number(biaya),
    })
      .then(({ data }) => {
        if (!aktif) return;
        setHasil({
          kunci,
          data: {
            otomatis: {
              belanja: data.subtotal ? dariApi(data.subtotal) : undefined,
              ongkir: data.delivery_fee ? dariApi(data.delivery_fee) : undefined,
            },
            opsi: data.options.map(dariApi),
          },
        });
      })
      .catch(() => {
        if (aktif) setHasil({ kunci, data: KOSONG });
      });

    return () => {
      aktif = false;
    };
  }, [kunci]);

  const cocok = hasil?.kunci === kunci;
  const data = cocok ? hasil.data : KOSONG;

  // Pilihan manual yang tidak lagi memenuhi syarat kembali ke otomatis
  const tentukan = (jenis: JenisPotongan) => {
    const id = manual[jenis];
    if (id === null) return undefined;
    return data.opsi.find((o) => o.id === id && o.jenis === jenis && o.potongan > 0) ?? data.otomatis[jenis];
  };

  const voucher: VoucherOtomatis = { belanja: tentukan("belanja"), ongkir: tentukan("ongkir") };
  return { voucher, opsi: data.opsi, memuat: kunci !== "" && !cocok };
}