import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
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
  const [fase, setFase] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [kode, setKode] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [tampil, setTampil] = useState(false);
  const [sisa, setSisa] = useState(0);
  const [memproses, setMemproses] = useState(false);

  // Hitung mundur kirim ulang
  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);

  const kembali = () => {
    if (fase === "reset") setFase("email");
    else router.back();
  };

  // Dipakai untuk kirim pertama dan kirim ulang
  const kirimKode = async () => {
    const alamat = email.trim().toLowerCase();
    if (!alamat.includes("@") || !alamat.includes(".")) {
      popup.alert("Email belum benar", "Masukkan email yang dipakai saat mendaftar.");
      return;
    }
    if (memproses) return;
    setMemproses(true);
    try {
      await passwordService.kirimKode(alamat);
      setEmail(alamat);
      setFase("reset");
      setSisa(DETIK_KIRIM_ULANG);
    } catch (error) {
      popup.alert(
        "Gagal mengirim kode",
        error instanceof ApiError ? error.message : "Kode belum bisa dikirim. Coba lagi.",
      );
    } finally {
      setMemproses(false);
    }
  };

  const ubahPassword = async () => {
    if (kode.length !== PANJANG_OTP) {
      popup.alert("Periksa kembali", `Masukkan kode ${PANJANG_OTP} digit dari email.`);
      return;
    }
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
        setKode("");
        popup.alert(
          "Kode salah",
          "Kode salah atau sudah kedaluwarsa. Minta kode baru kalau perlu.",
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
        error instanceof ApiError ? error.message : "Password belum bisa diubah. Coba lagi.",
      );
    } finally {
      setMemproses(false);
    }
  };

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
          <Text style={s.headerTitle}>Lupa Password</Text>
          <View style={s.back} />
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.card}>
            {fase === "email" ? (
              <>
                <Text style={s.title}>Pulihkan Akun</Text>
                <Text style={s.subtitle}>
                  Masukkan email akunmu. Kami kirim kode {PANJANG_OTP} digit untuk membuat
                  password baru.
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
              </>
            ) : (
              <>
                <Text style={s.title}>Buat Password Baru</Text>
                <Text style={s.subtitle}>
                  Jika {email} terdaftar, kode {PANJANG_OTP} digit sudah dikirim ke email itu.
                </Text>

                <Text style={s.label}>Kode dari Email</Text>
                <Kolom ikon="keypad-outline">
                  <TextInput
                    value={kode}
                    onChangeText={(t) => setKode(t.replace(/\D/g, "").slice(0, PANJANG_OTP))}
                    placeholder={`${PANJANG_OTP} digit kode`}
                    placeholderTextColor="#9299a6"
                    keyboardType="number-pad"
                    maxLength={PANJANG_OTP}
                    textContentType="oneTimeCode"
                    autoComplete="one-time-code"
                    style={s.input}
                  />
                </Kolom>

                <Text style={[s.label, { marginTop: 16 }]}>Password Baru</Text>
                <Kolom ikon="lock-closed-outline">
                  <TextInput
                    value={baru}
                    onChangeText={setBaru}
                    placeholder="Minimal 8 karakter"
                    placeholderTextColor="#9299a6"
                    secureTextEntry={!tampil}
                    autoCapitalize="none"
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

                <Text style={[s.label, { marginTop: 16 }]}>Ulangi Password Baru</Text>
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

                <Pressable
                  style={s.kirimUlang}
                  onPress={kirimKode}
                  disabled={sisa > 0 || memproses}
                  hitSlop={8}
                >
                  <Ionicons
                    name="mail-outline"
                    size={14}
                    color={sisa > 0 ? "#a3a8bd" : GREEN}
                  />
                  <Text style={[s.kirimUlangText, sisa > 0 && { color: "#a3a8bd" }]}>
                    {sisa > 0 ? `Kirim ulang kode dalam ${sisa} detik` : "Kirim ulang kode"}
                  </Text>
                </Pressable>
              </>
            )}
          </View>

          <View style={s.note}>
            <Text style={s.noteText}>
              <Text style={s.noteBold}>Jaga Kerahasiaan Akun: </Text>
              Jangan berikan kode ini kepada siapa pun, termasuk admin atau kurir.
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
  back: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#20283b" },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  card: { backgroundColor: "white", borderRadius: 14, padding: 16 },
  title: { fontSize: 22, fontWeight: "800", color: "#20283b" },
  subtitle: { fontSize: 13, color: "#65716c", marginTop: 6, marginBottom: 18, lineHeight: 19 },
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
  kirimUlang: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
  },
  kirimUlangText: { fontSize: 13, fontWeight: "700", color: GREEN },
  note: { marginTop: 16, paddingHorizontal: 4 },
  noteText: { fontSize: 12, color: "#65716c", lineHeight: 18 },
  noteBold: { fontWeight: "800", color: "#20283b" },
});