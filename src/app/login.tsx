import { useAlamat } from "@/context/alamat";
import { useProfil } from "@/context/profil";
import { useSesi } from "@/context/sesi";
import { ApiError } from "@/services/api";
import { authService } from "@/services/authservice";
import { otpService } from "@/services/otpservice";
import { keBeranda } from "@/utils/navigasi";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { popup } from "@/components/ui/popup";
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

const GREEN = "#006b32";

export default function LoginScreen() {
  const router = useRouter();
  const { profil } = useProfil();
  const { memuat, muatUlang } = useAlamat();
  const [identifier, setIdentifier] = useState(profil.telepon);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const { simpanToken, setMasuk } = useSesi();
  const [memproses, setMemproses] = useState(false);

  const masuk = async () => {
    if (!identifier.trim() || !password) {
      popup.alert(
        "Data belum lengkap",
        "Masukkan email / nomor telepon dan password.",
      );
      return;
    }
    if (memuat || memproses) return;
    setMemproses(true);
    try {
      const { token } = await authService.masuk(identifier, password);
      await simpanToken(token);
      // Alamat tersimpan di server per akun; kalau sudah ada, tidak perlu isi ulang
      const alamat = await muatUlang().catch(() => null);
      if (alamat && alamat.length > 0) {
        await setMasuk(true);
        keBeranda(router);
        return;
      }
      // Belum punya alamat (mis. pendaftaran terputus): wajib tentukan titik di peta
      router.push({ pathname: "/lokasi-awal", params: { lanjut: "login" } });
    } catch (error) {
      if (error instanceof ApiError && error.kode === "EMAIL_NOT_VERIFIED") {
        // Akun ada tapi belum verifikasi email: kirim kode baru lalu ke layar OTP
        const email = (error.data as { email?: string } | null)?.email ?? "";
        await otpService.kirim(email).catch(() => {});
        router.push({ pathname: "/verifikasi", params: { email } });
        return;
      }
      popup.alert(
        "Gagal masuk",
        error instanceof ApiError
          ? error.message
          : "Belum bisa masuk. Coba lagi.",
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
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable style={s.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#263247" />
          </Pressable>

          <Text style={s.title}>Masuk</Text>

          <View style={s.card}>
            <Text style={s.label}>Email / Nomor Telepon</Text>
            <View style={s.field}>
              <Ionicons
                name="phone-portrait-outline"
                size={18}
                color="#64706b"
              />
              <TextInput
                onChangeText={setIdentifier}
                placeholder="Masukkan Email / Nomor Telepon"
                placeholderTextColor="#9299a6"
                autoCapitalize="none"
                autoCorrect={false}
                style={s.input}
              />
            </View>

            <Text style={[s.label, { marginTop: 16 }]}>Password</Text>
            <View style={s.field}>
              <Ionicons name="lock-closed-outline" size={18} color="#64706b" />
              <TextInput
                onChangeText={setPassword}
                placeholder="Masukkan Password"
                placeholderTextColor="#9299a6"
                secureTextEntry={!show}
                style={s.input}
              />
              <Pressable onPress={() => setShow(!show)} hitSlop={10}>
                <Ionicons
                  name={show ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color="#65716c"
                />
              </Pressable>
            </View>

            <Pressable
              style={s.forgotWrap}
              onPress={() =>
                popup.alert(
                  "Lupa Password",
                  "Fitur pemulihan password akan tersedia setelah layanan autentikasi terhubung.",
                )
              }
            >
              <Text style={s.forgot}>Lupa Password?</Text>
            </Pressable>

            <Pressable
              style={[s.primary, memproses && { opacity: 0.6 }]}
              onPress={masuk}
              disabled={memproses}
            >
              <Text style={s.primaryText}>Masuk Sekarang</Text>
            </Pressable>
          </View>

          <View style={s.separator}>
            <View style={s.line} />
            <Text style={s.or}>atau masuk dengan</Text>
            <View style={s.line} />
          </View>

          <Pressable
            style={s.google}
            onPress={() =>
              popup.alert(
                "Google",
                "Login Google perlu dikonfigurasi dengan layanan autentikasi.",
              )
            }
          >
            <Image
              source={require("../../assets/icon/devicon_google.svg")}
              style={{ width: 20, height: 20 }}
              contentFit="contain"
            />
            <Text style={s.googleText}>Google</Text>
          </Pressable>

          <Text style={s.footer}>
            Belum punya akun?{" "}
            <Text
              style={s.link}
              onPress={() =>
                router.push({
                  pathname: "/lokasi-awal",
                  params: { lanjut: "register" },
                })
              }
            >
              Daftar di sini
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#faf9ff" },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#20283b",
    textAlign: "center",
    marginTop: 32,
    marginBottom: 28,
  },
  card: { backgroundColor: "white", borderRadius: 14, padding: 16 },
  label: { fontSize: 13, fontWeight: "700", color: "#20283b", marginBottom: 8 },
  field: {
    height: 50,
    borderRadius: 10,
    backgroundColor: "#f0f1ff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 10,
  },
  input: { flex: 1, fontSize: 14, color: "#263247", paddingVertical: 0 },
  forgotWrap: { alignSelf: "flex-end", marginTop: 12, marginBottom: 18 },
  forgot: { fontSize: 12, color: GREEN, fontWeight: "700" },
  primary: {
    height: 52,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { fontSize: 15, color: "white", fontWeight: "700" },
  separator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    marginBottom: 16,
  },
  line: { flex: 1, height: 1, backgroundColor: "#e3e3ea" },
  or: { fontSize: 12, color: "#85858d" },
  google: {
    height: 50,
    borderRadius: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  googleText: { fontSize: 14, color: "#333", fontWeight: "600" },
  footer: {
    textAlign: "center",
    fontSize: 13,
    color: "#74747d",
    marginTop: 28,
  },
  link: { color: GREEN, fontWeight: "700" },
});
