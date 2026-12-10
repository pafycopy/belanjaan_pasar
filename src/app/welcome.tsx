import { ReactNode, useEffect } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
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
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Muncul from "@/components/muncul";
import { useSplashSelesai } from "@/utils/splashstate";

const HIJAU = "#006b32";
const RASIO = 112 / 145;

const FITUR: { ikon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { ikon: "leaf-outline", label: "Segar" },
  { ikon: "bicycle-outline", label: "Diantar" },
  { ikon: "pricetag-outline", label: "Hemat" },
];

function Melayang({
  amplitudo = 10,
  durasi = 2200,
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
      amplitudo={12}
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
          opacity: 0.08,
          transform: [{ rotate: `${rotasi}deg` }],
        }}
      />
    </Melayang>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mulai = useSplashSelesai();

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#003d1b", "#006b32", "#2c9444"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <DaunHias
        src={require("../assets/splash/daun-b.svg")}
        ukuran={150}
        rotasi={15}
        posisi={{ top: "6%", right: -30 }}
        durasi={3000}
        delay={0}
      />
      <DaunHias
        src={require("../assets/splash/daun-d.svg")}
        ukuran={170}
        rotasi={-20}
        posisi={{ top: "36%", left: -50 }}
        durasi={3600}
        delay={400}
      />
      <DaunHias
        src={require("../assets/splash/daun-c.svg")}
        ukuran={110}
        rotasi={10}
        posisi={{ top: "20%", left: "10%" }}
        durasi={2800}
        delay={800}
      />

      <View style={[s.hero, { paddingTop: insets.top + 24 }]}>
        <Muncul mulai={mulai} durasi={700} jarak={30}>
          <Melayang amplitudo={9} durasi={2000}>
            <View style={s.halo}>
              <View style={s.badge}>
                <Image
                  source={require("../assets/logo-belanjaan.svg")}
                  style={s.logo}
                  contentFit="contain"
                />
              </View>
            </View>
          </Melayang>
        </Muncul>

        <Muncul mulai={mulai} delay={250} style={s.teksWrap}>
          <Text style={s.brandTop}>Belanjaan<Text style={s.brandBottom}>Pasar</Text></Text>
        </Muncul>

        <Muncul mulai={mulai} delay={400}>
          <Text style={s.tagline}>
            Belanja kebutuhan dapur dari pasar, diantar sampai rumah.
          </Text>
        </Muncul>

        <Muncul mulai={mulai} delay={550} style={s.fiturRow}>
          {FITUR.map((f) => (
            <View key={f.label} style={s.chip}>
              <Ionicons name={f.ikon} size={14} color="white" />
              <Text style={s.chipText}>{f.label}</Text>
            </View>
          ))}
        </Muncul>
      </View>

      <Muncul
        mulai={mulai}
        delay={700}
        jarak={90}
        durasi={650}
        style={[s.card, { paddingBottom: insets.bottom + 16 }]}
      >
        <Pressable
          style={({ pressed }) => [
            s.primary,
            pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
          ]}
          onPress={() =>
            router.push({
              pathname: "/lokasi-awal",
              params: { lanjut: "register" },
            })
          }
        >
          <Text style={s.primaryText}>Daftar Sekarang</Text>
          <Ionicons name="arrow-forward" size={18} color="white" />
        </Pressable>

        <Pressable
          style={({ pressed }) => [s.secondary, pressed && { opacity: 0.8 }]}
          onPress={() => router.push("/login")}
        >
          <Text style={s.secondaryText}>Sudah Punya Akun? Masuk</Text>
        </Pressable>

        <Pressable style={s.skipWrap} onPress={() => router.replace("/(tabs)")}>
          <Text style={s.skip}>Lewati & Lihat Katalog</Text>
          <Ionicons name="arrow-forward" size={14} color="#555" />
        </Pressable>
      </Muncul>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: HIJAU },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  halo: {
    width: 196,
    height: 196,
    borderRadius: 98,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  logo: { width: 100, height: 100 * RASIO },
  teksWrap: { alignItems: "center", marginTop: 22 },
  brandTop: { fontSize: 34, fontWeight: "800", color: "white" },
  brandBottom: {
    fontSize: 34,
    fontWeight: "800",
    color: "#a5dc4a",
    marginTop: -4,
  },
  tagline: {
    marginTop: 10,
    maxWidth: 290,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(255,255,255,0.88)",
  },
  fiturRow: { flexDirection: "row", gap: 8, marginTop: 18 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  chipText: { fontSize: 12, fontWeight: "700", color: "white" },
  card: {
    backgroundColor: "white",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 10,
  },
  primary: {
    height: 54,
    borderRadius: 14,
    backgroundColor: HIJAU,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryText: { fontSize: 16, color: "white", fontWeight: "700" },
  secondary: {
    height: 50,
    borderRadius: 14,
    backgroundColor: "#eef7f0",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: { fontSize: 14, color: HIJAU, fontWeight: "700" },
  skipWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  skip: { fontSize: 13, color: "#555" },
});