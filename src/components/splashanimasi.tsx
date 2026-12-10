import { useEffect, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Image } from "expo-image";
import Muncul from "@/components/muncul";
import { useSesi } from "@/context/sesi";
import { tandaiSplashSelesai } from "@/utils/splashstate";

const HIJAU = "#006b32";
const LEBAR = 230;
const TINGGI = (LEBAR * 112) / 145;
const SKALA = LEBAR / 145;
const MIN_TAMPIL = 2700; // ms, splash minimal tampil selama ini
const DURASI_LINGKARAN = 700; // lingkaran hijau melebar menutup layar
const DURASI_HILANG = 500;

// asal = titik pangkal daun (koordinat viewBox 145x112), jadi daun "tumbuh" dari situ
const DAUN: {
  id: string;
  src: number;
  asal: [number, number];
  delay: number;
}[] = [
  { id: "gelap", src: require("../assets/splash/daun-gelap.svg"), asal: [73, 73], delay: 900 },
  { id: "a", src: require("../assets/splash/daun-a.svg"), asal: [66, 26], delay: 1100 },
  { id: "b", src: require("../assets/splash/daun-b.svg"), asal: [85, 45], delay: 1250 },
  { id: "c", src: require("../assets/splash/daun-c.svg"), asal: [108, 36], delay: 1400 },
  { id: "d", src: require("../assets/splash/daun-d.svg"), asal: [83, 74], delay: 1550 },
];

function Keranjang() {
  const p = useSharedValue(0);

  useEffect(() => {
    p.set(
      withDelay(
        200,
        withTiming(1, { duration: 850, easing: Easing.out(Easing.back(1.1)) }),
      ),
    );
  }, [p]);

  const gaya = useAnimatedStyle(() => ({
    opacity: interpolate(p.get(), [0, 0.3], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateX: (1 - p.get()) * -LEBAR * 1.6 }],
  }));

  return (
    <Animated.View style={[s.layer, gaya]}>
      <Image
        source={require("../assets/splash/cart.svg")}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
      />
    </Animated.View>
  );
}

function Daun({
  src,
  asal,
  delay,
}: {
  src: number;
  asal: [number, number];
  delay: number;
}) {
  const p = useSharedValue(0);

  useEffect(() => {
    p.set(
      withDelay(delay, withSpring(1, { damping: 9, stiffness: 110, mass: 0.8 })),
    );
  }, [p, delay]);

  const gaya = useAnimatedStyle(() => {
    const v = p.get();
    return {
      opacity: interpolate(v, [0, 0.4], [0, 1], Extrapolation.CLAMP),
      transform: [{ scale: v }, { rotate: `${(1 - v) * -35}deg` }],
    };
  });

  return (
    <Animated.View
      style={[
        s.layer,
        { transformOrigin: `${asal[0] * SKALA}px ${asal[1] * SKALA}px` },
        gaya,
      ]}
    >
      <Image source={src} style={StyleSheet.absoluteFill} contentFit="contain" />
    </Animated.View>
  );
}

export default function SplashAnimasi() {
  const { memuat } = useSesi();
  const { width, height } = useWindowDimensions();
  const [minSelesai, setMinSelesai] = useState(false);
  const [terlihat, setTerlihat] = useState(true);
  const isiHilang = useSharedValue(0);
  const lingkaran = useSharedValue(0);
  const hilang = useSharedValue(0);

  // Pusat lingkaran sedikit di atas tengah layar (kira-kira di posisi logo).
  // Diameter dibuat cukup besar supaya sudut layar terjauh tetap tertutup.
  const GESER_ATAS = 40;
  const diameter = Math.hypot(width, height + GESER_ATAS * 3) + 60;

  useEffect(() => {
    const t = setTimeout(() => setMinSelesai(true), MIN_TAMPIL);
    return () => clearTimeout(t);
  }, []);

  const siapHilang = minSelesai && !memuat;

  useEffect(() => {
    if (!siapHilang) return;

    // 1) logo memudar + lingkaran hijau melebar
    isiHilang.set(
      withTiming(1, { duration: 320, easing: Easing.in(Easing.quad) }),
    );
    lingkaran.set(
      withTiming(1, {
        duration: DURASI_LINGKARAN,
        easing: Easing.inOut(Easing.cubic),
      }),
    );

    // 2) lingkaran hampir menutup penuh: overlay mulai memudar dan welcome mulai masuk
    const mulaiHilang = DURASI_LINGKARAN - 100;
    const t1 = setTimeout(() => {
      tandaiSplashSelesai();
      hilang.set(
        withTiming(1, {
          duration: DURASI_HILANG,
          easing: Easing.out(Easing.quad),
        }),
      );
    }, mulaiHilang);

    // 3) lepas overlay dari tampilan
    const t2 = setTimeout(
      () => setTerlihat(false),
      mulaiHilang + DURASI_HILANG,
    );

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [siapHilang, isiHilang, lingkaran, hilang]);

  const gayaRoot = useAnimatedStyle(() => ({ opacity: 1 - hilang.get() }));
  const gayaIsi = useAnimatedStyle(() => ({
    opacity: 1 - isiHilang.get(),
    transform: [{ scale: 1 + isiHilang.get() * 0.12 }],
  }));
  const gayaLingkaran = useAnimatedStyle(() => ({
    transform: [{ scale: Math.max(lingkaran.get(), 0.001) }],
  }));

  if (!terlihat) return null;

  return (
    <Animated.View style={[s.root, gayaRoot]}>
      <Animated.View
        style={[
          {
            position: "absolute",
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            backgroundColor: HIJAU,
            left: (width - diameter) / 2,
            top: (height - diameter) / 2 - GESER_ATAS,
          },
          gayaLingkaran,
        ]}
      />

      <Animated.View style={[s.isi, gayaIsi]}>
        <View style={{ width: LEBAR, height: TINGGI }}>
          <Keranjang />
          {DAUN.map((d) => (
            <Daun key={d.id} src={d.src} asal={d.asal} delay={d.delay} />
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#faf9ff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
    elevation: 50,
  },
  isi: { alignItems: "center" },
  layer: { position: "absolute", left: 0, top: 0, width: LEBAR, height: TINGGI },
  teksWrap: { alignItems: "center", marginTop: 56 },
  top: { fontSize: 30, fontWeight: "800", color: HIJAU },
  bottom: { fontSize: 30, fontWeight: "800", color: "#79bd27", marginTop: -2 },
});