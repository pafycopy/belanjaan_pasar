import AsyncStorage from "@react-native-async-storage/async-storage";
import { ItemKeranjang, ItemKeranjangInput } from "@/types/keranjang";
import { gabungkanItem } from "@/utils/keranjang";

/**
 * Kontrak akses data keranjang. Layar dan context hanya bicara ke interface ini.
 * Saat backend siap: buat implementasi yang memanggil API lalu ganti `keranjangRepository` di bawah.
 */
export interface KeranjangRepository {
  ambilSemua(): Promise<ItemKeranjang[]>;
  tambah(input: ItemKeranjangInput): Promise<ItemKeranjang[]>;
  ubahJumlah(uid: string, jumlah: number): Promise<ItemKeranjang[]>;
  hapus(uid: string): Promise<ItemKeranjang[]>;
  hapusBanyak(uids: readonly string[]): Promise<ItemKeranjang[]>;
  kosongkan(): Promise<ItemKeranjang[]>;
  ubahCatatan(uid: string, catatan: string): Promise<ItemKeranjang[]>;
}

const KUNCI = "belanjaan_pasar:keranjang:v1";

async function baca(): Promise<ItemKeranjang[]> {
  try {
    const raw = await AsyncStorage.getItem(KUNCI);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ItemKeranjang[]) : [];
  } catch {
    return [];
  }
}

async function simpan(daftar: ItemKeranjang[]): Promise<ItemKeranjang[]> {
  await AsyncStorage.setItem(KUNCI, JSON.stringify(daftar));
  return daftar;
}

function buatUid(): string {
  return `krj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// Implementasi sementara: disimpan di HP (bertahan setelah app ditutup).
const keranjangLokal: KeranjangRepository = {
  ambilSemua: baca,

  async tambah(input) {
    const baru = gabungkanItem(await baca(), input, buatUid());
    return simpan(baru);
  },

  async ubahJumlah(uid, jumlah) {
    const daftar = await baca();
    if (jumlah <= 0) return simpan(daftar.filter((i) => i.uid !== uid));
    return simpan(daftar.map((i) => (i.uid === uid ? { ...i, jumlah } : i)));
  },

  async ubahCatatan(uid, catatan) {
    const daftar = await baca();
    return simpan(
      daftar.map((i) =>
        i.uid === uid ? { ...i, catatan: catatan.trim() || undefined } : i,
      ),
    );
  },

  async hapus(uid) {
    return simpan((await baca()).filter((i) => i.uid !== uid));
  },

  async hapusBanyak(uids) {
    return simpan((await baca()).filter((i) => !uids.includes(i.uid)));
  },

  async kosongkan() {
    return simpan([]);
  },
};

// TODO (nanti): ganti ke repository yang memanggil API backend.
export const keranjangRepository: KeranjangRepository = keranjangLokal;
