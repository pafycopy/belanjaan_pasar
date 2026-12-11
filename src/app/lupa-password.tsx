import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { popup } from "@/components/ui/popup";
import { ApiError } from "@/services/api";
import { DETIK_KIRIM_ULANG, PANJANG_OTP } from "@/services/otpservice";
import { passwordService } from "@/services/passwordservice";

const GREEN = "#006b32";

const formatWaktu = (detik: number) => `00:${String(detik).padStart(2, "0")}`;

type NamaIkon = ComponentProps<typeof Ionicons>["name"];

function Kolom({ ikon, children }: { ikon: NamaIkon; children: ReactNode }) {
  return (
    <View style={s.field}>
      <Ionicons name={ikon} size={18} color="#64706b" />
      {children}
    </View>
  );
}

export default function LupaPasswordScreen() {
  const router = useRouter();
  const inputRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const [fase, setFase] = useState<"email" | "kode" | "baru">("email");
  const [email, setEmail] = useState("");
  const [kode, setKode] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [tampil, setTampil] = useState(false);
  const [sisa, setSisa] = useState(0);
  const [memproses, setMemproses] = useState(false);
  const [memeriksa, setMemeriksa] = useState(false);
  const [fokus, setFokus] = useState(true);
  const [galat, setGalat] = useState("");

  // Hitung mundur kirim ulang
  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);

  const kembali = () => {
    if (fase === "baru") {
      setKode("");
      setGalat("");
      setFase("kode");
    } else if (fase === "kode") {
      setFase("email");
    } else {
      router.back();
    }
  };

  // Fase 1 + kirim ulang: minta kode ke email
  const kirimKode = async () => {
    const alamat = email.trim().toLowerCase();
    if (!alamat.includes("@") || !alamat.includes(".")) {
      popup.alert(
        "Email belum benar",
        "Masukkan email yang dipakai saat mendaftar.",
      );
      return;
    }
    if (memproses) return;
    setMemproses(true);
    try {
      await passwordService.kirimKode(alamat);
      setEmail(alamat);
      setKode("");
      setGalat("");
      setSisa(DETIK_KIRIM_ULANG);
      setFase("kode");
    } catch (error) {
      popup.alert(
        "Gagal mengirim kode",
        error instanceof ApiError
          ? error.message
          : "Kode belum bisa dikirim. Coba lagi.",
      );
    } finally {
      setMemproses(false);
    }
  };

  const kirimUlang = () => {
    if (sisa > 0 || memproses) return;
    kirimKode();
  };

  // Fase 2: cek kode dulu, belum ada password
  const periksaKode = async (nilai: string) => {
    setMemeriksa(true);
    setGalat("");
    try {
      const benar = await passwordService.cekKode(email, nilai);
      if (!benar) {
        setGalat(
          "Kode salah atau sudah kedaluwarsa. Periksa kembali kode di email kamu.",
        );
        setKode("");
        inputRef.current?.focus();
        return;
      }
      setFase("baru");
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
      periksaKode(bersih);
    }
  };

  // Fase 3: password baru
  const ubahPassword = async () => {
    if (baru.length < 8) {
      popup.alert("Periksa kembali", "Password baru minimal 8 karakter.");
      return;
    }
    if (baru !== ulang) {
      popup.alert("Periksa kembali", "Konfirmasi password tidak sama.");
      return;
    }
    if (memproses) return;
    setMemproses(true);
    try {
      const berhasil = await passwordService.reset(email, kode, baru);
      if (!berhasil) {
        // Kode sudah tidak berlaku (mis. kedaluwarsa di tengah jalan): ulangi dari fase kode
        setKode("");
        setFase("kode");
        popup.alert(
          "Kode sudah tidak berlaku",
          "Minta kode baru lalu coba lagi.",
          undefined,
          { jenis: "bahaya" },
        );
        return;
      }
      popup.alert(
        "Password berhasil diubah",
        "Silakan masuk dengan password baru kamu.",
        [{ text: "Masuk", onPress: () => router.back() }],
        { jenis: "sukses" },
      );
    } catch (error) {
      popup.alert(
        "Gagal mengubah password",
        error instanceof ApiError
          ? error.message
          : "Password belum bisa diubah. Coba lagi.",
      );
    } finally {
      setMemproses(false);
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
          <Pressable style={s.back} onPress={kembali} hitSlop={10}>
            <Ionicons name="arrow-back" size={22} color={GREEN} />
          </Pressable>
          <Text style={s.headerTitle}>
            {fase === "kode" ? "Verifikasi" : "Lupa Password"}
          </Text>
          <View style={s.back} />
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          {fase === "email" && (
            <View style={s.card}>
              <Text style={s.title}>Pulihkan Akun</Text>
              <Text style={s.subtitle}>
                Masukkan email akunmu. Kami kirim kode {PANJANG_OTP} digit untuk
                membuat password baru.
              </Text>

              <Text style={s.label}>Email</Text>
              <Kolom ikon="mail-outline">
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Masukkan Email"
                  placeholderTextColor="#9299a6"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  style={s.input}
                />
              </Kolom>

              <Pressable
                style={[s.primary, memproses && { opacity: 0.6 }]}
                onPress={kirimKode}
                disabled={memproses}
              >
                <Text style={s.primaryText}>
                  {memproses ? "Mengirim..." : "Kirim Kode"}
                </Text>
              </Pressable>
            </View>
          )}

          {fase === "kode" && (
            <>
              <View style={s.card}>
                <Text style={s.title}>Masukkan Kode OTP</Text>
                <Text style={s.subtitle}>
                  Kode 6 digit telah terkirim via Email ke:
                </Text>

                <View style={s.emailPill}>
                  <Ionicons name="checkmark-circle" size={18} color={GREEN} />
                  <Text style={s.emailText} numberOfLines={1}>
                    {email}
                  </Text>
                  <Pressable
                    style={s.ubah}
                    onPress={() => setFase("email")}
                    hitSlop={8}
                  >
                    <Text style={s.ubahText}>Ubah</Text>
                    <Ionicons name="pencil" size={12} color={GREEN} />
                  </Pressable>
                </View>
              </View>

              {/* Kotak OTP: satu TextInput tersembunyi menampung ketikan */}
              <Pressable
                style={s.otpRow}
                onPress={() => inputRef.current?.focus()}
              >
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
                        <Text style={s.timerBold}>{formatWaktu(sisa)}</Text>{" "}
                        detik
                      </Text>
                    ) : (
                      <Text style={s.timerText}>Belum menerima kode?</Text>
                    )}
                  </View>

                  <Pressable
                    style={s.kirimUlang}
                    onPress={kirimUlang}
                    disabled={sisa > 0 || memproses}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="mail-outline"
                      size={14}
                      color={sisa > 0 ? "#a3a8bd" : GREEN}
                    />
                    <Text
                      style={[s.kirimUlangText, sisa > 0 && s.kirimUlangOff]}
                    >
                      Kirim ulang via Email
                    </Text>
                  </Pressable>
                </>
              )}

              <View style={s.note}>
                <Text style={s.noteText}>
                  <Text style={s.noteBold}>Jaga Kerahasiaan Akun: </Text>
                  Jangan berikan 6 digit OTP kepada siapa pun, termasuk admin
                  atau kurir.
                </Text>
              </View>
            </>
          )}

          {fase === "baru" && (
            <View style={s.card}>
              <Text style={s.title}>Buat Password Baru</Text>
              <Text style={s.subtitle}>
                Kode benar. Buat password baru untuk akun {email}.
              </Text>

              <Text style={s.label}>Password Baru</Text>
              <Kolom ikon="lock-closed-outline">
                <TextInput
                  value={baru}
                  onChangeText={setBaru}
                  placeholder="Minimal 8 karakter"
                  placeholderTextColor="#9299a6"
                  secureTextEntry={!tampil}
                  autoCapitalize="none"
                  autoFocus
                  style={s.input}
                />
                <Pressable onPress={() => setTampil(!tampil)} hitSlop={10}>
                  <Ionicons
                    name={tampil ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color="#65716c"
                  />
                </Pressable>
              </Kolom>

              <Text style={[s.label, { marginTop: 16 }]}>
                Ulangi Password Baru
              </Text>
              <Kolom ikon="lock-closed-outline">
                <TextInput
                  value={ulang}
                  onChangeText={setUlang}
                  placeholder="Ketik ulang password baru"
                  placeholderTextColor="#9299a6"
                  secureTextEntry={!tampil}
                  autoCapitalize="none"
                  style={s.input}
                />
              </Kolom>

              <Pressable
                style={[s.primary, memproses && { opacity: 0.6 }]}
                onPress={ubahPassword}
                disabled={memproses}
              >
                <Text style={s.primaryText}>
                  {memproses ? "Memproses..." : "Ubah Password"}
                </Text>
              </Pressable>
            </View>
          )}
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
  subtitle: {
    fontSize: 13,
    color: "#65716c",
    marginTop: 6,
    marginBottom: 14,
    lineHeight: 19,
  },
  label: { fontSize: 13, fontWeight: "700", color: "#20283b", marginBottom: 8 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: "#f4f5f7",
  },
  input: { flex: 1, fontSize: 14, color: "#20283b" },
  primary: {
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  primaryText: { color: "white", fontSize: 15, fontWeight: "700" },

  // Fase OTP (disalin dari layar verifikasi)
  emailPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#f0f1ff",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
  },
  emailText: { flex: 1, fontSize: 14, fontWeight: "700", color: "#20283b" },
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
