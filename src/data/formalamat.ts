import { KeyboardTypeOptions } from "react-native";
import { IconName } from "@/types/ui";
import { Aturan, AturanForm } from "@/utils/validasi";

/**
 * Definisi field form sebagai data: label, placeholder, keyboard, dan aturan validasi.
 * Komponen <TextField field={...}> merender field apa pun dari definisi ini.
 */
export type DefinisiField = {
  label: string;
  placeholder: string;
  wajib?: boolean; // tampilkan tanda * di label
  bantuan?: string; // teks bantuan di bawah judul
  ikon?: IconName;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  maxLength?: number;
  aturan?: Aturan;
};

export const FIELD_ALAMAT = {
  namaPenerima: {
    label: "Nama Penerima",
    placeholder: "Ketik nama Anda disini",
    wajib: true,
    ikon: "person-outline",
    aturan: { wajib: true, min: 2, pesan: "Nama penerima wajib diisi" },
  },
  noHp: {
    label: "Nomor HP Penerima",
    placeholder: "Contoh: 081234567890",
    wajib: true,
    ikon: "call-outline",
    keyboardType: "phone-pad",
    maxLength: 16,
    aturan: {
      wajib: true,
      pola: /^(\+62|62|0)8[0-9]{8,12}$/,
      pesan: "Nomor HP wajib diisi, contoh: 081234567890",
    },
  },
  jalan: {
    label: "Nama Jalan, Nomor Rumah & RT / RW",
    placeholder: "Contoh: Jl. Raya Pasar No. 123 RT 01 RW 02",
    wajib: true,
    multiline: true,
    aturan: {
      wajib: true,
      min: 5,
      pesan: "Alamat lengkap wajib diisi (jalan dan nomor)",
    },
  },
  kelurahan: {
    label: "Kelurahan",
    placeholder: "Contoh: Petukangan Utara",
    wajib: true,
    aturan: { wajib: true, min: 3, pesan: "Kelurahan wajib diisi" },
  },
  patokan: {
    label: "Patokan Rumah / Tempat Cantolan",
    bantuan:
      "Penting saat gerbang komplek masih sepi atau pintu belum dibuka pukul 06.00 pagi.",
    placeholder:
      "Contoh: Pagar besi warna hitam tinggi, depan bundaran Blok H. Gantung kantong ayam di cantolan dinding dekat meteran air.",
    multiline: true,
  },
  // Muncul hanya saat kategori "Lainnya"; aturannya kondisional (lihat ATURAN_KATEGORI_KUSTOM)
  kategoriKustom: {
    label: "Nama Label",
    placeholder: "Nama label, contoh: Rumah Ibu",
    maxLength: 30,
  },
} satisfies Record<string, DefinisiField>;

export const ATURAN_KATEGORI_KUSTOM: Aturan = {
  wajib: true,
  min: 2,
  pesan: "Tulis nama label alamat",
};

export const FIELD_WILAYAH = {
  wilayah: {
    label: "Kecamatan",
    placeholder: "Contoh: Pesanggrahan",
    wajib: true,
    aturan: { wajib: true, min: 3, pesan: "Kecamatan wajib diisi" },
  },
  kota: {
    label: "Kota / Kabupaten",
    placeholder: "Contoh: Jakarta Selatan",
    wajib: true,
    aturan: { wajib: true, min: 3, pesan: "Kota / Kabupaten wajib diisi" },
  },
  kodePos: {
    label: "Kode Pos",
    placeholder: "11640",
    keyboardType: "number-pad",
    maxLength: 5,
    aturan: { pola: /^\d{5}$/, pesan: "Kode pos harus 5 angka" },
  },
} satisfies Record<string, DefinisiField>;

export type KunciAlamat = keyof typeof FIELD_ALAMAT;
export type KunciWilayah = keyof typeof FIELD_WILAYAH;
export type KunciForm = KunciAlamat | KunciWilayah;

// Susunan field di lembar wilayah: tiap array = satu baris, flex = lebar relatif
export const BARIS_WILAYAH: readonly (readonly {
  kunci: KunciWilayah;
  flex?: number;
}[])[] = [[{ kunci: "wilayah" }], [{ kunci: "kota" }], [{ kunci: "kodePos" }]];

// Kumpulkan aturan validasi langsung dari definisi field
export function aturanDari<K extends string>(
  fields: Record<K, DefinisiField>,
): AturanForm<K> {
  const hasil: AturanForm<K> = {};
  for (const kunci of Object.keys(fields) as K[]) {
    const aturan = fields[kunci].aturan;
    if (aturan) hasil[kunci] = aturan;
  }
  return hasil;
}

export const ATURAN_WILAYAH = aturanDari(FIELD_WILAYAH);
export const ATURAN_FORM: AturanForm<KunciForm> = {
  ...aturanDari(FIELD_ALAMAT),
  ...ATURAN_WILAYAH,
};
