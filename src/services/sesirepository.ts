import AsyncStorage from "@react-native-async-storage/async-storage";

// Flag "sudah masuk" dan token login disimpan di HP.
const KUNCI_SESI = "belanjaan_pasar:sesi:v1";
const KUNCI_TOKEN = "belanjaan_pasar:token:v1";

export type SesiTersimpan = { masuk: boolean; token: string | null };

export const sesiRepository = {
  async ambil(): Promise<SesiTersimpan> {
    try {
      const [flag, token] = await Promise.all([
        AsyncStorage.getItem(KUNCI_SESI),
        AsyncStorage.getItem(KUNCI_TOKEN),
      ]);
      // Sesi lama (flag tanpa token) tidak berlaku lagi: harus login ulang.
      return { masuk: flag === "1" && !!token, token };
    } catch {
      return { masuk: false, token: null };
    }
  },
  async simpanToken(token: string | null): Promise<void> {
    if (token) await AsyncStorage.setItem(KUNCI_TOKEN, token);
    else await AsyncStorage.removeItem(KUNCI_TOKEN);
  },
  async simpanMasuk(masuk: boolean): Promise<void> {
    if (masuk) await AsyncStorage.setItem(KUNCI_SESI, "1");
    else await AsyncStorage.removeItem(KUNCI_SESI);
  },
};