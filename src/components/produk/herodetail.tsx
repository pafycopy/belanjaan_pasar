import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import GambarProduk from "@/components/produk/gambarproduk";
import { SATUAN_BAWAAN } from "@/data/produk";
import { alpha, colors, radius, spacing } from "@/theme";
import { Produk } from "@/types/produk";

type Props = { produk: Produk };

// Foto besar di paling atas, dengan penanda stok menipis / habis di kiri bawah.
export default function HeroDetail({ produk }: Props) {
  const satuan = produk.satuan ?? SATUAN_BAWAAN;
  const stok = produk.stok;
  const menipis = stok != null && stok > 0 && stok <= 5;
  const habis = stok != null && stok <= 0;

  return (
    <View style={styles.wrap}>
      <GambarProduk gambar={produk.gambar} style={styles.foto} fit="cover" />

      {/* gradasi tipis di bawah supaya penanda stok terbaca di foto terang */}
      <LinearGradient
        colors={["transparent", alpha.black30]}
        style={styles.gradasi}
        pointerEvents="none"
      />

      {menipis || habis ? (
        <View style={[styles.penandaStok, habis && styles.penandaHabis]}>
          <Ionicons name={habis ? "close-circle" : "flame"} size={14} color={colors.white} />
          <Text style={styles.teksStok}>
            {habis ? "Stok habis" : `Sisa ${stok} ${satuan}`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.fieldBg },
  foto: { aspectRatio: 1, borderRadius: 0 },
  gradasi: { position: "absolute", left: 0, right: 0, bottom: 0, height: 110 },
  penandaStok: {
    position: "absolute",
    left: spacing.md,
    bottom: 36, // di atas lengkungan kartu info yang menimpa foto
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.orange,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  penandaHabis: { backgroundColor: colors.couponInactive },
  teksStok: { color: colors.white, fontSize: 12, fontWeight: "700" },
});