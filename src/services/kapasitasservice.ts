import { useEffect, useState } from "react";
import { KAPASITAS_KERANJANG_KG } from "@/data/keranjang";
import { ambilJson, kirimJson } from "@/services/api";
import { BarisKeranjang } from "@/utils/keranjang";

const PATH = "/api/customer/checkout/capacity";

let maksGram = KAPASITAS_KERANJANG_KG * 1000;
let sudahDimuat = false;

export type AturanBerat = {
  normalKg: number;
  blokKg: number;
  biayaBlok: number;
};
let aturan: AturanBerat | null = null;

async function muatKapasitas(): Promise<number> {
  try {
    const r = await ambilJson<{
      data: {
        max_weight_grams: number;
        normal_weight_grams: number;
        weight_block_grams: number;
        weight_block_fee: number;
      };
    }>(PATH);
    maksGram = r.data.max_weight_grams;
    aturan = {
      normalKg: r.data.normal_weight_grams / 1000,
      blokKg: r.data.weight_block_grams / 1000,
      biayaBlok: r.data.weight_block_fee,
    };
    sudahDimuat = true;
  } catch {
    // tetap pakai nilai terakhir
  }
  return maksGram;
}

export function useAturanBerat(): AturanBerat | null {
  const [nilai, setNilai] = useState(aturan);
  useEffect(() => {
    void muatKapasitas().then(() => setNilai(aturan));
  }, []);
  return nilai;
}

// Langsung mengembalikan nilai, supaya tombol tambah tidak menunggu internet
export function kapasitasGram(): number {
  if (!sudahDimuat) void muatKapasitas();
  return maksGram;
}

export function useKapasitasKg(): number {
  const [gram, setGram] = useState(maksGram);
  useEffect(() => {
    void muatKapasitas().then(setGram);
  }, []);
  return gram / 1000;
}

// Melempar ApiError bila kelebihan berat
export async function cekBeratDiServer(
  baris: readonly BarisKeranjang[],
): Promise<void> {
  await kirimJson(PATH, {
    items: baris.map(({ item }) => ({
      market_product_id: Number(item.produkId),
      quantity: item.jumlah,
    })),
  });
}
