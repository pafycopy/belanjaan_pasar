import { ApiError } from "@/services/api";
import { authService } from "@/services/authservice";
import { lokasiAwalStore } from "@/services/lokasiawalstore";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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

export default function RegisterScreen() {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [mengirim, setMengirim] = useState(false);

  // Daftar wajib diawali cek lokasi. Bila datanya hilang, kembali ke layar cek lokasi.
  useEffect(() => {
    if (!lokasiAwalStore.ambil()) {
      router.replace({
        pathname: "/lokasi-awal",
        params: { lanjut: "register" },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const daftar = async () => {
    if (
      !nama.trim() ||
      !phone.trim() ||
      !email.trim() ||
      password.length < 8 ||
      !agree
    ) {
      popup.alert(
        "Periksa kembali",
        "Lengkapi semua data, gunakan kata sandi minimal 8 karakter, dan setujui syarat & ketentuan.",
      );
      return;
    }
    setMengirim(true);
    try {
      // Backend membuat akun (belum terverifikasi) dan langsung mengirim kode OTP ke email
      await authService.daftar({
        nama: nama.trim(),
        telepon: phone.trim(),
        email: email.trim(),
        password,
      });
      router.push({
        pathname: "/verifikasi",
        params: {
          email: email.trim(),
          nama: nama.trim(),
          telepon: phone.trim(),
        },
      });
    } catch (error) {
      let pesan = "Pendaftaran belum dapat diproses. Coba lagi.";
      if (error instanceof ApiError) {
        if (error.galat?.email)
          pesan = "Email tidak valid atau sudah terdaftar. Coba masuk.";
        else if (error.galat?.phone)
          pesan =
            "Nomor WhatsApp tidak valid atau sudah terdaftar. Coba masuk.";
        else if (error.galat?.password)
          pesan = "Kata sandi minimal 8 karakter.";
        else pesan = error.message;
      }
      popup.alert("Gagal", pesan);
    } finally {
      setMengirim(false);
    }
  };

  const field = (
    label: string,
    value: string,
    set: (v: string) => void,
    placeholder: string,
    icon: any,
    iconColor = "#65716c",
    opts: any = {},
  ) => (
    <View style={s.group}>
      <Text style={s.label}>{label}</Text>
      <View style={s.field}>
        {typeof icon === "string" ? (
          <Ionicons name={icon as any} size={18} color={iconColor} />
        ) : (
          <Image source={icon} style={s.iconImg} contentFit="contain" />
        )}
        <TextInput
          value={value}
          onChangeText={set}
          placeholder={placeholder}
          placeholderTextColor="#9299a6"
          style={s.input}
          {...opts}
        />
      </View>
    </View>
  );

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

          <Text style={s.title}>Daftar</Text>

          <View style={s.card}>
            {field(
              "Nama Lengkap",
              nama,
              setNama,
              "Contoh: Siti Rahmawati",
              "person",
            )}
            {field(
              "Nomor WhatsApp Aktif",
              phone,
              setPhone,
              "0812-3456-7890",
              require("../../assets/icon/chat.svg"),
              undefined,
              { keyboardType: "phone-pad" },
            )}
            {field(
              "Alamat Email",
              email,
              setEmail,
              "siti.rahmawati@email.com",
              "mail-outline",
              "#65716c",
              { keyboardType: "email-address", autoCapitalize: "none" },
            )}

            <View style={s.group}>
              <Text style={s.label}>Kata Sandi</Text>
              <View style={s.field}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#65716c"
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimal 8 karakter"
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
            </View>

            <Pressable style={s.termsRow} onPress={() => setAgree(!agree)}>
              <View style={[s.check, agree && s.checked]}>
                {agree ? (
                  <Ionicons name="checkmark" size={14} color="white" />
                ) : null}
              </View>
              <Text style={s.terms}>
                Saya menyetujui <Text style={s.link}>Syarat & Ketentuan</Text>{" "}
                serta <Text style={s.link}>Kebijakan Privasi</Text> Sura
                Mandiri.
              </Text>
            </Pressable>

            <Pressable
              style={[s.primary, mengirim && { opacity: 0.6 }]}
              onPress={daftar}
              disabled={mengirim}
            >
              <Text style={s.primaryText}>Daftar & Mulai Belanja</Text>
              <Ionicons name="arrow-forward" size={18} color="white" />
            </Pressable>
          </View>

          <View style={s.separator}>
            <View style={s.line} />
            <Text style={s.or}>atau daftar dengan</Text>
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
            Sudah punya akun?{" "}
            <Text style={s.link} onPress={() => router.push("/login")}>
              Masuk sekarang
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
    marginTop: 24,
    marginBottom: 20,
  },
  card: { backgroundColor: "white", borderRadius: 14, padding: 16 },
  group: { marginBottom: 14 },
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
  iconImg: { width: 18, height: 18 },
  input: { flex: 1, fontSize: 14, color: "#263247", paddingVertical: 0 },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 2,
    marginBottom: 16,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 5,
    backgroundColor: "#e4e8ff",
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { backgroundColor: GREEN },
  terms: { flex: 1, fontSize: 12, color: "#555", lineHeight: 18 },
  link: { color: GREEN, fontWeight: "700" },
  primary: {
    height: 52,
    borderRadius: 10,
    backgroundColor: GREEN,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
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
  primaryText: { fontSize: 15, color: "white", fontWeight: "700" },
  footer: {
    textAlign: "center",
    fontSize: 13,
    color: "#74747d",
    marginTop: 24,
  },
});
