import { useState } from "react";
import { useRouter } from "expo-router";
import { popup } from "@/components/ui/popup";
import { useAlamat } from "@/context/alamat";
import { useSesi } from "@/context/sesi";
import { ApiError } from "@/services/api";
import { authService } from "@/services/authservice";
import { ambilIdTokenGoogle } from "@/services/googleservice";
import { keBeranda } from "@/utils/navigasi";

export function useMasukGoogle() {
  const router = useRouter();
  const { simpanToken, setMasuk } = useSesi();
  const { muatUlang } = useAlamat();
  const [memprosesGoogle, setMemproses] = useState(false);

  const masukGoogle = async () => {
    if (memprosesGoogle) return;
    setMemproses(true);
    try {
      const idToken = await ambilIdTokenGoogle();
      if (!idToken) return; // pengguna membatalkan pemilih akun

      const { token } = await authService.google(idToken);
      await simpanToken(token);

      // Sama seperti login biasa: alamat tersimpan di server, kalau sudah ada tidak perlu isi ulang
      const alamat = await muatUlang().catch(() => null);
      if (alamat && alamat.length > 0) {
        await setMasuk(true);
        keBeranda(router);
        return;
      }
      router.push({ pathname: "/lokasi-awal", params: { lanjut: "login" } });
    } catch (error) {
      if (__DEV__) console.warn("Google sign-in:", error);
      popup.alert(
        "Gagal masuk dengan Google",
        error instanceof ApiError
          ? error.message
          : "Belum bisa masuk dengan Google. Coba lagi.",
      );
    } finally {
      setMemproses(false);
    }
  };

  return { masukGoogle, memprosesGoogle };
}