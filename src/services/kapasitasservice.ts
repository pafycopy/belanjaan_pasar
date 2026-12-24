import { useEffect, useState } from "react";
import { KAPASITAS_KERANJANG_KG } from "@/data/keranjang";
import { ambilJson, kirimJson } from "@/services/api";
import { BarisKeranjang } from "@/utils/keranjang";

const PATH = "/api/customer/checkout/capacity";

let maksGram = KAPASITAS_KERANJANG_KG * 1000;
let sudahDimuat = false;

async function muatKapasitas(): Promise<number> {
  try {
    const r = await ambilJson<{ data: { max_weight_grams: number } }>(PATH);
    maksGram = r.data.max_weight_grams;
    sudahDimuat = true;
  } catch {
    // tetap pakai nilai terakhir
  }
  return maksGram;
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
export async function cekBeratDiServer(baris: readonly BarisKeranjang[]): Promise<void> {
  await kirimJson(PATH, {
    items: baris.map(({ item }) => ({
      market_product_id: Number(item.produkId),
      quantity: item.jumlah,
    })),
  });
}