import { useEffect, useRef, useState } from "react";
import { Animated, View, Text, Pressable, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { alpha, colors, fontSize, radius, spacing } from "@/theme";

type Props = {
  openAt?: string; // format "06:00"
  closeAt?: string; // format "10:00"
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const toSeconds = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 3600 + m * 60;
};
const pad = (n: number) => String(n).padStart(2, "0");

// Jam WIB (UTC+7), tidak bergantung pada zona waktu HP
function getWIB() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
}

// Titik berdenyut penanda kios sedang buka
function TitikHidup() {
  const denyut = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(denyut, { toValue: 1, duration: 1600, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [denyut]);

  return (
    <View style={styles.titikWrap}>
      <Animated.View
        style={[
          styles.titik,
          styles.cincin,
          {
            opacity: denyut.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
            transform: [{ scale: denyut.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }],
          },
        ]}
      />
      <View style={styles.titik} />
    </View>
  );
}

export default function KiosStatusCard({
  openAt = "06:00",
  closeAt = "10:00",
  onPress,
  style,
}: Props) {
  const [now, setNow] = useState(getWIB);

  useEffect(() => {
    const timer = setInterval(() => setNow(getWIB()), 1000);
    return () => clearInterval(timer);
  }, []);

  const open = toSeconds(openAt);
  const isOpen = now >= open && now < toSeconds(closeAt);
  const sisa = (open - now + 86400) % 86400;

  const hitungMundur = [
    { nilai: Math.floor(sisa / 3600), label: "jam" },
    { nilai: Math.floor((sisa % 3600) / 60), label: "menit" },
    { nilai: sisa % 60, label: "detik" },
  ];

  return (
    <LinearGradient
      colors={isOpen ? [colors.heroA, colors.heroB] : [colors.danger, colors.dangerDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, style]}
    >
      {/* Ikon besar samar sebagai hiasan */}
      <Ionicons name="storefront" size={110} color={alpha.white08} style={styles.hiasan} />

      <View style={styles.topRow}>
        <Text style={styles.title}>
          Kios Buka {openAt.replace(":", ".")} - {closeAt.replace(":", ".")} WIB
        </Text>
        <View style={styles.clock}>
          <Ionicons name="time-outline" size={12} color={colors.white} />
          <Text style={styles.clockText}>
            {pad(Math.floor(now / 3600))}.{pad(Math.floor((now % 3600) / 60))} WIB
          </Text>
        </View>
      </View>

      {isOpen ? (
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.box, styles.boxBuka, pressed && styles.ditekan]}
        >
          <TitikHidup />
          <Text style={styles.openText}>Sedang Buka</Text>
        </Pressable>
      ) : (
        <View>
          <Text style={styles.caption}>Kios akan buka dalam</Text>
          <View style={styles.countRow}>
            {hitungMundur.map((h) => (
              <View key={h.label} style={styles.tile}>
                <Text style={styles.angka}>{pad(h.nilai)}</Text>
                <Text style={styles.satuan}>{h.label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, padding: 14, gap: spacing.md, overflow: "hidden" },
  hiasan: { position: "absolute", right: -16, bottom: -22 },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  title: { flex: 1, color: colors.white, fontSize: fontSize.md, fontWeight: "700" },
  clock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clockText: { color: colors.white, fontSize: fontSize.xxs, fontWeight: "700" },
  box: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  boxBuka: { flexDirection: "row", gap: spacing.md },
  ditekan: { transform: [{ scale: 0.98 }] },
  openText: { color: colors.dark, fontSize: fontSize.xl, fontWeight: "800" },
  titikWrap: { width: 10, height: 10 },
  titik: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  cincin: { position: "absolute" },
  caption: { color: alpha.white85, fontSize: fontSize.xs, marginBottom: 6 },
  countRow: { flexDirection: "row", gap: spacing.sm },
  tile: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
  },
  angka: {
    color: colors.textStrong,
    fontSize: fontSize.display,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  satuan: { color: colors.muted, fontSize: fontSize.xxs },
});