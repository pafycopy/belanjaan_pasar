import { useSesi } from "@/context/sesi";
import { ApiError } from "@/services/api";
import { lokasiAwalStore } from "@/services/lokasiawalstore";
import {
    DETIK_KIRIM_ULANG,
    otpService,
    PANJANG_OTP,
} from "@/services/otpservice";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { popup } from "@/components/ui/popup";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GREEN = "#006b32";

const formatWaktu = (detik: number) => `00:${String(detik).padStart(2, "0")}`;

export default function VerifikasiScreen() {
  const router = useRouter();
  const { simpanToken } = useSesi();
  const {
    email = "",
    nama = "",
    telepon = "",
  } = useLocalSearchParams<{
    email?: string;
    nama?: string;
    telepon?: string;
  }>();

  const inputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const [kode, setKode] = useState("");
  const [fokus, setFokus] = useState(true);
  const [sisa, setSisa] = useState(DETIK_KIRIM_ULANG);
  const [memeriksa, setMemeriksa] = useState(false);
  const [galat, setGalat] = useState("");

  // Hitung mundur kirim ulang
  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);

  const verifikasi = async (nilai: string) => {
    setMemeriksa(true);
    setGalat("");
    try {
      const hasil = await otpService.cek(email, nilai);
      if (!hasil) {
        setGalat(
          "Kode salah atau sudah kedaluwarsa. Periksa kembali kode di email kamu.",
        );
        setKode("");
        inputRef.current?.focus();
        return;
      }
      // OTP benar -> simpan token. Akun jadi aktif setelah detail alamat disimpan.
      await simpanToken(hasil.token);

      // Lokasi sudah dicek di awal (lokasi-awal); lanjut isi detail alamat.
      const draft = lokasiAwalStore.ambil();
      if (draft) {
        lokasiAwalStore.kosongkan();
        router.replace({
          pathname: "/alamat/detail" as const,
          params: { ...draft, awal: "1", nama, telepon },
        });
      } else {
        // Data lokasi hilang (mis. app ditutup di tengah alur): cek lokasi ulang.
        router.replace({
          pathname: "/lokasi-awal",
          params: { lanjut: "login", nama, telepon },
        });
      }
    } catch (error) {
      popup.alert(
        "Gagal",
        error instanceof ApiError
          ? error.message
          : "Kode belum dapat diverifikasi. Coba lagi.",
      );
      setKode("");
    } finally {
      setMemeriksa(false);
    }
  };

  const ubahKode = (teks: string) => {
    const bersih = teks.replace(/\D/g, "").slice(0, PANJANG_OTP);
    setKode(bersih);
    setGalat("");
    if (bersih.length === PANJANG_OTP) {
      inputRef.current?.blur();
      verifikasi(bersih);
    }
  };

  const kirimUlang = async () => {
    if (sisa > 0) return;
    try {
      await otpService.kirim(email);
      setKode("");
      setGalat("");
      setSisa(DETIK_KIRIM_ULANG);
      inputRef.current?.focus();
    } catch (error) {
      popup.alert(
        "Gagal",
        error instanceof ApiError
          ? error.message
          : "Kode belum dapat dikirim ulang. Coba lagi.",
      );
    }
  };

  const aktif = Math.min(kode.length, PANJANG_OTP - 1);

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={s.header}>
          <Pressable style={s.back} onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="arrow-back" size={22} color={GREEN} />
          </Pressable>
          <Text style={s.headerTitle}>Verifikasi</Text>
          <View style={s.back} />
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.card}>
            <Text style={s.title}>Masukkan Kode OTP</Text>
            <Text style={s.subtitle}>
              Kode 6 digit telah terkirim via Email ke:
            </Text>

            <View style={s.emailPill}>
              <Ionicons name="checkmark-circle" size={18} color={GREEN} />
              <Text style={s.email} numberOfLines={1}>
                {email}
              </Text>
              <Pressable
                style={s.ubah}
                onPress={() => router.back()}
                hitSlop={8}
              >
                <Text style={s.ubahText}>Ubah</Text>
                <Ionicons name="pencil" size={12} color={GREEN} />
              </Pressable>
            </View>
          </View>

          {/* Kotak OTP: satu TextInput tersembunyi menampung ketikan */}
          <Pressable style={s.otpRow} onPress={() => inputRef.current?.focus()}>
            {Array.from({ length: PANJANG_OTP }).map((_, i) => {
              const digit = kode[i] ?? "";
              const sedangAktif = fokus && !memeriksa && i === aktif;
              return (
                <View
                  key={i}
                  style={[
                    s.box,
                    sedangAktif && s.boxAktif,
                    !!galat && s.boxGalat,
                  ]}
                >
                  {digit ? (
                    <Text style={s.digit}>{digit}</Text>
                  ) : sedangAktif ? (
                    <View style={s.cursor} />
                  ) : null}
                </View>
              );
            })}
            <TextInput
              ref={inputRef}
              value={kode}
              onChangeText={ubahKode}
              onFocus={() => setFokus(true)}
              onBlur={() => setFokus(false)}
              keyboardType="number-pad"
              maxLength={PANJANG_OTP}
              autoFocus
              editable={!memeriksa}
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              caretHidden
              style={s.hiddenInput}
            />
          </Pressable>

          {galat ? <Text style={s.galat}>{galat}</Text> : null}

          {memeriksa ? (
            <View style={s.memeriksa}>
              <ActivityIndicator size="small" color={GREEN} />
              <Text style={s.memeriksaText}>Memeriksa kode...</Text>
            </View>
          ) : (
            <>
              <View style={s.timerPill}>
                <Ionicons name="time-outline" size={14} color="#6b6b73" />
                {sisa > 0 ? (
                  <Text style={s.timerText}>
                    Kirim ulang kode dalam{" "}
                    <Text style={s.timerBold}>{formatWaktu(sisa)}</Text> detik
                  </Text>
                ) : (
                  <Text style={s.timerText}>Belum menerima kode?</Text>
                )}
              </View>

              <Pressable
                style={s.kirimUlang}
                onPress={kirimUlang}
                disabled={sisa > 0}
                hitSlop={8}
              >
                <Ionicons
                  name="mail-outline"
                  size={14}
                  color={sisa > 0 ? "#a3a8bd" : GREEN}
                />
                <Text style={[s.kirimUlangText, sisa > 0 && s.kirimUlangOff]}>
                  Kirim ulang via Email
                </Text>
              </Pressable>
            </>
          )}

          <View style={s.note}>
            <Text style={s.noteText}>
              <Text style={s.noteBold}>Jaga Kerahasiaan Akun: </Text>
              Jangan berikan 6 digit OTP kepada siapa pun, termasuk admin atau
              kurir.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#faf9ff" },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  back: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#20283b" },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  card: { backgroundColor: "white", borderRadius: 14, padding: 16 },
  title: { fontSize: 22, fontWeight: "800", color: "#20283b" },
  subtitle: { fontSize: 13, color: "#65716c", marginTop: 6, marginBottom: 14 },
  emailPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#f0f1ff",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
  },
  email: { flex: 1, fontSize: 14, fontWeight: "700", color: "#20283b" },
  ubah: { flexDirection: "row", alignItems: "center", gap: 4 },
  ubahText: { fontSize: 12, fontWeight: "700", color: GREEN },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  box: {
    width: 46,
    height: 52,
    borderRadius: 10,
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  boxAktif: { borderColor: GREEN, backgroundColor: "#f4faf6" },
  boxGalat: { borderColor: "#e53935" },
  digit: { fontSize: 22, fontWeight: "700", color: "#20283b" },
  cursor: { width: 2, height: 24, backgroundColor: GREEN, borderRadius: 1 },
  hiddenInput: { position: "absolute", width: 1, height: 1, opacity: 0 },
  galat: {
    color: "#e53935",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 12,
  },
  memeriksa: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginVertical: 12,
  },
  memeriksaText: { fontSize: 13, color: "#65716c" },
  timerPill: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#f0f1ff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  timerText: { fontSize: 12, color: "#55555d" },
  timerBold: { fontWeight: "800", color: "#20283b" },
  kirimUlang: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    marginBottom: 20,
  },
  kirimUlangText: { fontSize: 12, fontWeight: "700", color: GREEN },
  kirimUlangOff: { color: "#a3a8bd" },
  note: { backgroundColor: "#f0f1ff", borderRadius: 12, padding: 14 },
  noteText: { fontSize: 12, color: "#55555d", lineHeight: 18 },
  noteBold: { fontWeight: "800", color: "#20283b" },
});
