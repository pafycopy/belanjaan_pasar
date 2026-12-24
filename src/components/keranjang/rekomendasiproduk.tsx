import { StyleSheet, Text, View } from "react-native";
import KartuProduk from "@/components/produk/kartuproduk";
import { useFavorit } from "@/context/favorit";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { Produk } from "@/types/produk";

type Props = {
  produk: Produk[];
  onPress: (produk: Produk) => void;
};

// Katalog saat keranjang kosong: kartu dan susunannya sama dengan tab Produk
export default function RekomendasiProduk({ produk, onPress }: Props) {
  const { isFavorit, toggle } = useFavorit();

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.title}>{TEKS.keranjang.kosong.rekomendasi}</Text>
      </View>

      <View style={styles.grid}>
        {produk.map((item) => (
          <KartuProduk
            key={item.id}
            produk={item}
            favorit={isFavorit(item.id)}
            onToggleFavorit={() => void toggle(item.id)}
            onPress={() => onPress(item)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: spacing.md },
  header: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
    alignItems: "center",
  },
  title: { fontSize: 12, fontWeight: "700", color: colors.text },
  // sama dengan styles.grid di app/(tabs)/produk.tsx
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingTop: spacing.md,
  },
});