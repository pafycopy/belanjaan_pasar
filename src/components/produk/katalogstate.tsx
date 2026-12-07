import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme";

type Props = {
  galat: boolean;
  pesan?: string | null;
  onUlang: () => void;
};

// Pengisi area daftar produk: sedang memuat dari API, atau gagal memuat (dengan tombol coba lagi).
export default function KatalogState({ galat, pesan, onUlang }: Props) {
  if (!galat) {
    return (
      <View style={styles.box}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <View style={styles.box}>
      <Text style={styles.pesan}>{pesan || "Produk belum bisa dimuat."}</Text>
      <Pressable style={styles.tombol} onPress={onUlang} accessibilityRole="button" accessibilityLabel="Coba muat produk lagi">
        <Text style={styles.teksTombol}>Coba lagi</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md, width: "100%" },
  pesan: { color: colors.muted, textAlign: "center" },
  tombol: { backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 18, paddingVertical: 10 },
  teksTombol: { color: colors.white, fontWeight: "700", fontSize: 13 },
});
