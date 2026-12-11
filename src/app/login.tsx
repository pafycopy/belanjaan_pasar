import { useAlamat } from "@/context/alamat";
import { useProfil } from "@/context/profil";
import { useSesi } from "@/context/sesi";
import { ApiError } from "@/services/api";
import { authService } from "@/services/authservice";
import { otpService } from "@/services/otpservice";
import { keBeranda } from "@/utils/navigasi";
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

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profil } = useProfil();
  const { memuat, muatUlang } = useAlamat();
  const [identifier, setIdentifier] = useState(profil.telepon);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [fokus, setFokus] = useState<"identifier" | "password" | null>(null);
  const { simpanToken, setMasuk } = useSesi();
  const [memproses, setMemproses] = useState(false);
  const { masukGoogle, memprosesGoogle } = useMasukGoogle();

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
    <View style={s.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#003d1b", "#006b32", "#2c9444"]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={s.gradient}
      />
      <DaunHias
        src={require("../assets/splash/daun-b.svg")}
        ukuran={130}
        rotasi={15}
        posisi={{ top: 40, right: -26 }}
        durasi={3000}
        delay={0}
      />
      <DaunHias
        src={require("../assets/splash/daun-d.svg")}
        ukuran={120}
        rotasi={-20}
        posisi={{ top: 150, left: -40 }}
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
                <Text style={s.title}>Selamat Datang</Text>
                <Text style={s.subtitle}>
                  Masuk untuk lanjut belanja kebutuhan dapur dari pasar.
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
            <Text style={s.label}>Email / Nomor Telepon</Text>
            <View style={[s.field, fokus === "identifier" && s.fieldFokus]}>
              <Ionicons
                name="person-outline"
                size={19}
                color={fokus === "identifier" ? GREEN : "#8a948f"}
              />
              <TextInput
                onChangeText={setIdentifier}
                onFocus={() => setFokus("identifier")}
                onBlur={() => setFokus(null)}
                placeholder="Masukkan Email / Nomor Telepon"
                placeholderTextColor="#9aa3a0"
                autoCapitalize="none"
                autoCorrect={false}
                style={s.input}
              />
            </View>

            <Text style={[s.label, { marginTop: 18 }]}>Password</Text>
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
                placeholder="Masukkan Password"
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

            <Pressable
              style={s.forgotWrap}
              onPress={() => router.push("/lupa-password")}
            >
              <Text style={s.forgot}>Lupa Password?</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                s.primary,
                memproses && { opacity: 0.6 },
                pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
              ]}
              onPress={masuk}
              disabled={memproses}
            >
              <Text style={s.primaryText}>
                {memproses ? "Memproses..." : "Masuk Sekarang"}
              </Text>
              {!memproses ? (
                <Ionicons name="arrow-forward" size={18} color="white" />
              ) : null}
            </Pressable>

            <View style={s.separator}>
              <View style={s.line} />
              <Text style={s.or}>atau masuk dengan</Text>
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
    height: 380,
  },
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 28 },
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
    marginTop: 24,
  },
  halo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  logo: { width: 48, height: 48 * RASIO },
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
  input: { flex: 1, fontSize: 14, color: "#263247", paddingVertical: 0 },
  forgotWrap: { alignSelf: "flex-end", marginTop: 12, marginBottom: 22 },
  forgot: { fontSize: 12, color: GREEN, fontWeight: "700" },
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
  link: { color: GREEN, fontWeight: "800" },
});
