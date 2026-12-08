import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const HIJAU = "#006b32";

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.brand}>
        <Image
          source={require("../assets/logo-belanjaan.svg")}
          style={s.logo}
          contentFit="contain"
        />
        <Text style={s.brandTop}>Belanjaan</Text>
        <Text style={s.brandBottom}>Pasar</Text>
      </View>

      <View style={s.actions}>
        <Pressable
          style={s.primary}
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

        <Pressable style={s.secondary} onPress={() => router.push("/login")}>
          <Text style={s.secondaryText}>Sudah Punya Akun? Masuk</Text>
        </Pressable>

        <Pressable style={s.skipWrap} onPress={() => router.replace("/(tabs)")}>
          <Text style={s.skip}>Lewati & Lihat Katalog</Text>
          <Ionicons name="arrow-forward" size={14} color="#555" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#faf9ff", paddingHorizontal: 24 },
  brand: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 40,
  },
  logo: { width: 160, height: 140, marginBottom: 8 },
  brandTop: { fontSize: 32, fontWeight: "800", color: HIJAU },
  brandBottom: {
    fontSize: 32,
    fontWeight: "800",
    color: "#79bd27",
    marginTop: -2,
  },
  actions: { width: "100%", gap: 10, paddingBottom: 16 },
  primary: {
    height: 54,
    borderRadius: 12,
    backgroundColor: HIJAU,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryText: { fontSize: 16, color: "white", fontWeight: "700" },
  secondary: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "white",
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
