import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GambarProduk from "@/components/produk/gambarproduk";
import { colors, radius, spacing } from "@/theme";
import { Produk } from "@/types/produk";
import { adaPromo, formatHarga, hematRupiah } from "@/utils/produk";
import PerSatuan from "@/components/produk/persatuan";

type Props = {
  produk: Produk;
  onPress: () => void; // buka detail produk
  onTambah: () => void; // tombol "+": tambah ke keranjang
};

// Kartu produk ringkas untuk daftar yang digeser ke samping (mis. "Produk Favorit Anda")
export default function KartuProdukRingkas({
  produk,
  onPress,
  onTambah,
}: Props) {
  const promo = adaPromo(produk);
  const adaRating =
    (produk.jumlahRating ?? 0) > 0 && (produk.ratingRata ?? 0) > 0;
  const deskripsi = produk.ringkas?.[0];
  const persenDiskon = promo
    ? (produk.persenDiskon ??
      Math.round(
        (((produk.hargaCoret ?? 0) - produk.harga) / (produk.hargaCoret || 1)) *
          100,
      ))
    : 0;

  return (
    <Pressable style={styles.kartu} onPress={onPress}>
      <GambarProduk
        gambar={produk.gambar}
        style={styles.gambar}
        fit="contain"
      />

      <Text style={styles.nama} numberOfLines={2}>
        {produk.nama}
      </Text>
      {deskripsi ? (
        <Text style={styles.deskripsi} numberOfLines={1}>
          {deskripsi}
        </Text>
      ) : null}

      <View style={styles.garis} />

      <View style={styles.barisHarga}>
        <Text
          style={styles.harga}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.78}
        >
          {formatHarga(produk.harga)}
          <PerSatuan satuan={produk.satuan} />
        </Text>
        {promo ? (
          <View style={styles.badgeDiskon}>
            <Text style={styles.teksBadgeDiskon}>Diskon {persenDiskon} %</Text>
          </View>
        ) : null}
      </View>

      {promo ? (
        <View style={styles.infoDiskon}>
          <Text
            style={styles.hargaCoret}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {formatHarga(produk.hargaCoret ?? 0)}
          </Text>
          <Text
            style={styles.hemat}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            Hemat {formatHarga(hematRupiah(produk))}
          </Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.infoToko}>
          {produk.toko ? (
            <Text style={styles.toko} numberOfLines={1}>
              {produk.toko}
            </Text>
          ) : null}
          {adaRating ? (
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color={colors.gold} />
              <Text style={styles.ratingTeks}>
                {(produk.ratingRata ?? 0).toFixed(1)}
              </Text>
              <Text style={styles.jumlahUlasan}>
                ({produk.jumlahRating} ulasan)
              </Text>
            </View>
          ) : null}
        </View>
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onTambah();
          }}
          hitSlop={8}
          style={styles.tambah}
          accessibilityRole="button"
          accessibilityLabel={`Tambah ${produk.nama} ke keranjang`}
        >
          <Ionicons name="add" size={20} color={colors.white} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kartu: {
    width: 190,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  gambar: { aspectRatio: 1.2, borderRadius: radius.sm },
  nama: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.textStrong,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  deskripsi: { fontSize: 11, color: colors.muted, marginTop: 2 },
  garis: { height: 1, backgroundColor: colors.border, marginTop: spacing.sm },
  barisHarga: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: spacing.sm,
  },
  harga: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "800",
    color: colors.primary,
  },
  badgeDiskon: {
    flexShrink: 0,
    backgroundColor: "#F6D9D9",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  teksBadgeDiskon: {
    color: "#C93636",
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "500",
  },
  infoDiskon: {
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: 2,
    minWidth: 0,
    width: "100%",
  },
  hargaCoret: {
    flexShrink: 1,
    minWidth: 0,
    color: "#737373",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    textDecorationLine: "line-through",
    textDecorationColor: "#737373",
  },
  hemat: {
    flexShrink: 1,
    minWidth: 0,
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  infoToko: { flex: 1, minWidth: 0, gap: 2 },
  toko: { color: colors.textStrong, fontSize: 12, fontWeight: "700" },
  rating: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingTeks: { color: colors.textStrong, fontSize: 12, fontWeight: "800" },
  jumlahUlasan: { color: colors.textSoft, fontSize: 8 },
  tambah: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.dark,
    alignItems: "center",
    justifyContent: "center",
  },
});
