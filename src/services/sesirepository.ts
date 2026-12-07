import AsyncStorage from "@react-native-async-storage/async-storage";

// Status "sudah masuk" disimpan di HP. Saat backend siap: ganti dengan token sesi dari server.
const KUNCI_SESI = "belanjaan_pasar:sesi:v1";

export const sesiRepository = {
  async ambil(): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(KUNCI_SESI)) === "1";
    } catch {
      return false;
    }
  },
  async simpan(masuk: boolean): Promise<void> {
    if (masuk) await AsyncStorage.setItem(KUNCI_SESI, "1");
    else await AsyncStorage.removeItem(KUNCI_SESI);
  },
};
