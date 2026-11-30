import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import GambarProduk from "@/components/produk/gambarproduk";
import Radio from "@/components/ui/radio";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { ItemKeranjang } from "@/types/keranjang";
import { Produk } from "@/types/produk";
import { formatHarga } from "@/utils/produk";

type Props = {
  item: ItemKeranjang;
  produk: Produk;
  dipilih: boolean;
  onPilih: () => void;
  onKurang: () => void;
  onTambah: () => void;
  onHapus: () => void;
};

export default function ItemKeranjangCard({
  item, produk, dipilih, onPilih, onKurang, onTambah, onHapus,
}: Props) {
  const varian = item.catatan?.trim() || TEKS.keranjang.produkSegar;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPilih}
        style={styles.radio}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: dipilih }}
        accessibilityLabel={TEKS.keranjang.pilihProduk(produk.nama)}
        hitSlop={8}
      >
        <Radio dipilih={dipilih} />
      </Pressable>

      <Pressable onPress={onPilih} style={styles.areaProduk}>
          <GambarProduk gambar={produk.gambar} style={styles.gambar} fit="contain" />
          <View style={styles.info}>
            <Text style={styles.nama} numberOfLines={2}>{produk.nama}</Text>
            <Text style={styles.varian} numberOfLines={1}>{varian}</Text>
            <Text style={styles.harga}>{formatHarga(item.hargaSatuan)}</Text>
          </View>
        </Pressable>

        <View style={styles.kontrol}>
          <Pressable
            onPress={onHapus}
            hitSlop={8}
            style={styles.hapus}
            accessibilityRole="button"
            accessibilityLabel={`Hapus ${produk.nama} dari keranjang`}
          >
            <Ionicons name="close" size={17} color={colors.textSoft} />
          </Pressable>

          <View style={styles.stepper}>
            <Pressable style={styles.stepButton} onPress={onKurang} hitSlop={4} accessibilityRole="button" accessibilityLabel="Kurangi jumlah">
              <Ionicons name="remove" size={15} color={colors.textSoft} />
            </Pressable>
            <Text style={styles.jumlah}>{item.jumlah}</Text>
            <Pressable style={styles.stepButton} onPress={onTambah} hitSlop={4} accessibilityRole="button" accessibilityLabel="Tambah jumlah">
              <Ionicons name="add" size={15} color={colors.textSoft} />
            </Pressable>
          </View>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  radio: {
    width: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  areaProduk: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  gambar: {
    width: 68,
    height: 68,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  info: {
    flex: 1,
    minWidth: 0,
    marginLeft: spacing.sm,
    justifyContent: "center",
  },
  nama: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "600",
  },
  varian: {
    color: colors.dark,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
  },
  harga: {
    color: colors.primary,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: "800",
    marginTop: 3,
  },
  kontrol: {
    alignSelf: "stretch",
    justifyContent: "space-between",
    alignItems: "flex-end",
    minWidth: 68,
  },
  hapus: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.accentSoftStrong,
    borderRadius: radius.md,
    minHeight: 32,
  },
  stepButton: {
    width: 29,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  jumlah: {
    minWidth: 20,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
});
