import AsyncStorage from "@react-native-async-storage/async-storage";

export interface PencarianRepository {
  ambilSemua(): Promise<string[]>;
  simpan(kataKunci: string[]): Promise<string[]>;
  hapusSemua(): Promise<void>;
}

const KUNCI = "belanjaan_pasar:pencarian-terakhir:v1";

const pencarianLokal: PencarianRepository = {
  async ambilSemua() {
    try {
      const raw = await AsyncStorage.getItem(KUNCI);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .slice(0, 8);
    } catch {
      return [];
    }
  },

  async simpan(kataKunci) {
    const unik = kataKunci
      .map((item) => item.trim())
      .filter(Boolean)
      .filter((item, index, daftar) =>
        daftar.findIndex((nilai) => nilai.toLocaleLowerCase() === item.toLocaleLowerCase()) === index
      )
      .slice(0, 8);
    await AsyncStorage.setItem(KUNCI, JSON.stringify(unik));
    return unik;
  },

  async hapusSemua() {
    await AsyncStorage.removeItem(KUNCI);
  },
};

export const pencarianRepository: PencarianRepository = pencarianLokal;
