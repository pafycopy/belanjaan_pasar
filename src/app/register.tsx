import { ApiError } from "@/services/api";
import { authService } from "@/services/authservice";
import { lokasiAwalStore } from "@/services/lokasiawalstore";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ReactNode, useEffect, useState } from "react";
import { popup } from "@/components/ui/popup";
import Muncul from "@/components/muncul";
import { useMasukGoogle } from "@/hooks/usemasukgoogle";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const GREEN = "#006b32";
const RASIO = 112 / 145;

function Melayang({
  amplitudo = 10,
  durasi = 2400,
  delay = 0,
  style,
  children,
}: {
  amplitudo?: number;
  durasi?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const y = useSharedValue(0);

  useEffect(() => {
    y.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(-amplitudo, {
              duration: durasi,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(0, {
              duration: durasi,
              easing: Easing.inOut(Easing.sin),
            }),
          ),
          -1,
        ),
      ),
    );
  }, [y, amplitudo, durasi, delay]);

  const gaya = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() }],
  }));

  return <Animated.View style={[style, gaya]}>{children}</Animated.View>;
}

function DaunHias({
  src,
  ukuran,
  rotasi,
  posisi,
  durasi,
  delay,
}: {
  src: number;
  ukuran: number;
  rotasi: number;
  posisi: ViewStyle;
  durasi: number;
  delay: number;
}) {
  return (
    <Melayang
      amplitudo={10}
      durasi={durasi}
      delay={delay}
      style={[{ position: "absolute" }, posisi]}
    >
      <Image
        source={src}
        tintColor="#ffffff"
        contentFit="contain"
        style={{
          width: ukuran,
          height: ukuran * RASIO,
          opacity: 0.09,
          transform: [{ rotate: `${rotasi}deg` }],
        }}
      />
    </Melayang>
  );
}

// Jumlah jenis karakter di password: kapital, kecil, angka, simbol (0 sampai 4)
const hitungKombinasi = (p: string) =>
  [/[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length;

const EMAIL_VALID = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [nama, setNama] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [mengirim, setMengirim] = useState(false);
  const [fokus, setFokus] = useState<string | null>(null);
  const { masukGoogle, memprosesGoogle } = useMasukGoogle("register");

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
    const kosong = [
      !nama.trim() && "Nama lengkap",
      !phone.trim() && "Nomor WhatsApp",
      !email.trim() && "Email",
      !password && "Kata sandi",
    ].filter(Boolean) as string[];

    if (kosong.length === 4) {
      popup.alert(
        "Data belum diisi",
        "Semua kolom masih kosong. Lengkapi data pendaftaranmu dulu.",
      );
      return;
    }
    if (kosong.length > 0) {
      popup.alert(
        "Data belum lengkap",
        `Kolom berikut masih kosong: ${kosong.join(", ")}.`,
      );
      return;
    }
    if (!EMAIL_VALID.test(email.trim())) {
      popup.alert(
        "Format email tidak valid",
        "Periksa penulisan email kamu, contoh: nama@gmail.com.",
      );
      return;
    }
    if (password.length < 8) {
      popup.alert(
        "Kata sandi terlalu pendek",
        "Kata sandi minimal 8 karakter.",
      );
      return;
    }
    if (hitungKombinasi(password) < 2) {
      popup.alert(
        "Kata sandi terlalu lemah",
        "Gabungkan minimal 2 jenis karakter: huruf kapital, huruf kecil, angka, atau simbol.",
      );
      return;
    }
    if (!agree) {
      popup.alert(
        "Syarat & ketentuan belum disetujui",
        "Centang persetujuan syarat & ketentuan untuk melanjutkan.",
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

  // Kekuatan = jumlah jenis karakter: 1 Lemah, 2 Cukup kuat, 3 Kuat, 4 Sangat kuat
  const kekuatan = password ? hitungKombinasi(password) : 0;
  const warnaKekuatan = ["#e6e9e7", "#e53935", "#f59a23", "#79bd27", GREEN][
    kekuatan
  ];
  const labelKekuatan = ["", "Lemah", "Cukup kuat", "Kuat", "Sangat kuat"][
    kekuatan
  ];

  const field = (
    kunci: string,
    label: string,
    value: string,
    set: (v: string) => void,
    placeholder: string,
    icon: any,
    opts: any = {},
  ) => (
    <View style={s.group}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.field, fokus === kunci && s.fieldFokus]}>
        {typeof icon === "string" ? (
          <Ionicons
            name={icon as any}
            size={19}
            color={fokus === kunci ? GREEN : "#8a948f"}
          />
        ) : (
          <Image
            source={icon}
            style={s.iconImg}
            contentFit="contain"
            tintColor={fokus === kunci ? GREEN : "#8a948f"}
          />
        )}
        <TextInput
          value={value}
          onChangeText={set}
          onFocus={() => setFokus(kunci)}
          onBlur={() => setFokus(null)}
          placeholder={placeholder}
          placeholderTextColor="#9aa3a0"
          style={s.input}
          {...opts}
        />
      </View>
    </View>
  );

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#003d1b", "#006b32", "#2c9444"]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={s.gradient}
      />
      <DaunHias
        src={require("../assets/splash/daun-c.svg")}
        ukuran={120}
        rotasi={12}
        posisi={{ top: 40, right: -20 }}
        durasi={3000}
        delay={0}
      />
      <DaunHias
        src={require("../assets/splash/daun-d.svg")}
        ukuran={120}
        rotasi={-20}
        posisi={{ top: 130, left: -40 }}
        durasi={3600}
        delay={400}
      />

      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={[s.header, { paddingTop: insets.top + 12 }]}>
            <Pressable
              style={({ pressed }) => [s.back, pressed && { opacity: 0.7 }]}
              onPress={() => router.back()}
              hitSlop={8}
            >
              <Ionicons name="arrow-back" size={20} color="white" />
            </Pressable>

            <Muncul durasi={600} jarak={20} style={s.heroRow}>
              <View style={s.halo}>
                <View style={s.badge}>
                  <Image
                    source={require("../assets/logo-belanjaan.svg")}
                    style={s.logo}
                    contentFit="contain"
                  />
                </View>
              </View>
              <View style={s.heroText}>
                <Text style={s.title}>Buat Akun Baru</Text>
                <Text style={s.subtitle}>
                  Daftar gratis dan mulai belanja kebutuhan dapur dari pasar.
                </Text>
              </View>
            </Muncul>
          </View>

          <Muncul
            delay={150}
            jarak={60}
            durasi={600}
            style={[s.sheet, { paddingBottom: insets.bottom + 24 }]}
          >
            {field(
              "nama",
              "Nama Lengkap",
              nama,
              setNama,
              "Contoh: Siti Rahmawati",
              "person-outline",
            )}
            {field(
              "phone",
              "Nomor WhatsApp Aktif",
              phone,
              setPhone,
              "0812-3456-7890",
              require("../../assets/icon/chat.svg"),
              { keyboardType: "phone-pad" },
            )}
            {field(
              "email",
              "Alamat Email",
              email,
              setEmail,
              "siti.rahmawati@email.com",
              "mail-outline",
              {
                keyboardType: "email-address",
                autoCapitalize: "none",
                autoCorrect: false,
              },
            )}

            <View style={s.group}>
              <Text style={s.label}>Kata Sandi</Text>
              <View style={[s.field, fokus === "password" && s.fieldFokus]}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={fokus === "password" ? GREEN : "#8a948f"}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFokus("password")}
                  onBlur={() => setFokus(null)}
                  placeholder="Minimal 8 karakter"
                  placeholderTextColor="#9aa3a0"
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
              {password ? (
                <View style={s.kekuatanRow}>
                  <View style={s.kekuatanBars}>
                    {[1, 2, 3, 4].map((i) => (
                      <View
                        key={i}
                        style={[
                          s.kekuatanBar,
                          {
                            backgroundColor:
                              i <= kekuatan ? warnaKekuatan : "#e6e9e7",
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[s.kekuatanLabel, { color: warnaKekuatan }]}>
                    {labelKekuatan}
                  </Text>
                </View>
              ) : null}
              {kekuatan === 1 ? (
                <Text style={s.kekuatanHint}>
                  Terlalu lemah. Gabungkan minimal 2 jenis: huruf kapital, huruf
                  kecil, angka, atau simbol.
                </Text>
              ) : null}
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
              style={({ pressed }) => [
                s.primary,
                mengirim && { opacity: 0.6 },
                pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
              ]}
              onPress={daftar}
              disabled={mengirim}
            >
              <Text style={s.primaryText}>
                {mengirim ? "Memproses..." : "Daftar & Mulai Belanja"}
              </Text>
              {!mengirim ? (
                <Ionicons name="arrow-forward" size={18} color="white" />
              ) : null}
            </Pressable>

            <View style={s.separator}>
              <View style={s.line} />
              <Text style={s.or}>atau daftar dengan</Text>
              <View style={s.line} />
            </View>

            <Pressable
              style={[s.google, memprosesGoogle && { opacity: 0.6 }]}
              onPress={masukGoogle}
              disabled={memprosesGoogle}
            >
              <Image
                source={require("../../assets/icon/devicon_google.svg")}
                style={{ width: 20, height: 20 }}
                contentFit="contain"
              />
              <Text style={s.googleText}>Lanjutkan dengan Google</Text>
            </Pressable>

            <Text style={s.footer}>
              Sudah punya akun?{" "}
              <Text style={s.link} onPress={() => router.push("/login")}>
                Masuk sekarang
              </Text>
            </Text>
          </Muncul>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "white" },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 340,
  },
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 24 },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.24)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 20,
  },
  halo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  logo: { width: 44, height: 44 * RASIO },
  heroText: { flex: 1 },
  title: { fontSize: 26, fontWeight: "800", color: "white" },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,0.88)",
  },
  sheet: {
    flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 28,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -6 },
    elevation: 12,
  },
  group: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: "#20283b", marginBottom: 8 },
  field: {
    height: 54,
    borderRadius: 14,
    backgroundColor: "#f4f6f5",
    borderWidth: 1.5,
    borderColor: "transparent",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
  },
  fieldFokus: { backgroundColor: "#f1f9f3", borderColor: GREEN },
  iconImg: { width: 19, height: 19 },
  input: { flex: 1, fontSize: 14, color: "#263247", paddingVertical: 0 },
  kekuatanRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  kekuatanBars: { flex: 1, flexDirection: "row", gap: 6 },
  kekuatanBar: { flex: 1, height: 4, borderRadius: 2 },
  kekuatanLabel: {
    fontSize: 11,
    fontWeight: "700",
    minWidth: 62,
    textAlign: "right",
  },
  kekuatanHint: {
    fontSize: 11,
    color: "#e53935",
    marginTop: 6,
    lineHeight: 16,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 2,
    marginBottom: 20,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 7,
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: "#c9d1cd",
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { backgroundColor: GREEN, borderColor: GREEN },
  terms: { flex: 1, fontSize: 12, color: "#555", lineHeight: 18 },
  link: { color: GREEN, fontWeight: "800" },
  primary: {
    height: 54,
    borderRadius: 14,
    backgroundColor: GREEN,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: GREEN,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  primaryText: { fontSize: 16, color: "white", fontWeight: "700" },
  separator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 24,
    marginBottom: 18,
  },
  line: { flex: 1, height: 1, backgroundColor: "#e6e9e7" },
  or: { fontSize: 12, color: "#85858d" },
  google: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: "#e3e7e5",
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
    marginTop: 26,
  },
});
