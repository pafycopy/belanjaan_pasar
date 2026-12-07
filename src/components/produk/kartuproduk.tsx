import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GambarProduk from "@/components/produk/gambarproduk";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { Produk } from "@/types/produk";
import { adaPromo, formatHarga, hematRupiah } from "@/utils/produk";

// Lebar kartu bila ditaruh di daftar yang digeser ke samping (Terlaris, Promo Hari Ini).
export const LEBAR_KARTU_GESER = 190;

type Props = {
  produk: Produk;
  onPress: () => void;
  favorit?: boolean;
  onToggleFavorit?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Kartu katalog bersama untuk katalog reguler, Promo Hari Ini, dan Produk Terlaris.
 * Urutan konten dijaga konsisten: gambar, nama/favorit, varian, harga, lalu toko/rating.
 * Rating hanya tampil setelah ada penilaian dari user — tidak ada nilai hardcoded.
 */
export default function KartuProduk({
  produk,
  onPress,
  favorit = false,
  onToggleFavorit,
  style,
}: Props) {
  const promo = adaPromo(produk);
  const adaRating =
    (produk.jumlahRating ?? 0) > 0 && (produk.ratingRata ?? 0) > 0;

  const varianProduk = produk.varian?.length
    ? produk.varian
    : ["ayam-bakar", "ayam-kfc", "ayam-potong-8", "ayam-jumbo"].includes(
          produk.id,
        )
      ? ["1 Ekor", "2 Ekor", "3 Ekor", "4 Ekor", "5 Ekor"]
      : [];
  const labelVarian =
    varianProduk.length > 2
      ? `${varianProduk[0]} - ${varianProduk[varianProduk.length - 1]}`
      : varianProduk.join(" - ");
  const persenDiskon = promo
    ? (produk.persenDiskon ??
      Math.round(
        (((produk.hargaCoret ?? 0) - produk.harga) / (produk.hargaCoret || 1)) *
          100,
      ))
    : 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.kartu, style, pressed && styles.ditekan]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={TEKS.katalog.lihatProduk(produk.nama)}
    >
      <GambarProduk
        gambar={produk.gambar}
        style={styles.gambar}
        fit="contain"
      />

      <View style={styles.barisNama}>
        <Text style={styles.nama} numberOfLines={2}>
          {produk.nama}
        </Text>
        {onToggleFavorit ? (
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              onToggleFavorit();
            }}
            hitSlop={8}
            style={styles.tombolFavorit}
            accessibilityRole="button"
            accessibilityLabel={
              favorit
                ? TEKS.katalog.favoritHapus(produk.nama)
                : TEKS.katalog.favoritTambah(produk.nama)
            }
          >
            <Ionicons
              name={favorit ? "heart" : "heart-outline"}
              size={25}
              color={favorit ? colors.danger : colors.textStrong}
            />
          </Pressable>
        ) : null}
      </View>

      {labelVarian ? (
        <Text style={styles.varian} numberOfLines={1}>
          {labelVarian}
        </Text>
      ) : null}

      <View style={styles.pemisah} />

      <View style={styles.bagianHarga}>
        <View style={styles.barisHarga}>
          <Text
            style={[styles.harga, promo && styles.hargaPromo]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
          >
            {formatHarga(produk.harga)}
          </Text>
          {promo ? (
            <View style={styles.badgeDiskon}>
              <Text style={styles.teksBadgeDiskon}>
                Diskon {persenDiskon} %
              </Text>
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
      </View>

      <View style={styles.footer}>
        <Text style={styles.toko} numberOfLines={1}>
          {produk.toko ?? ""}
        </Text>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kartu: {
    width: "49.5%",
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  ditekan: { opacity: 0.92 },
  gambar: {
    aspectRatio: 1,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  barisNama: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  nama: {
    flex: 1,
    color: colors.textStrong,
    fontSize: 17,
    lineHeight: 18,
    fontWeight: "800",
  },
  tombolFavorit: { padding: 1, marginTop: -2 },
  varian: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 17,
    fontStyle: "italic",
    marginTop: spacing.xs,
  },
  pemisah: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: 4,
    marginBottom: 4,
  },
  bagianHarga: { },
  barisHarga: {
    minHeight: 29,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  harga: {
    flex: 1,
    minWidth: 0,
    color: colors.primary,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "800",
    flexShrink: 1,
  },
  hargaPromo: { color: colors.primary },
  badgeDiskon: {
    flexShrink: 0,
    backgroundColor: "#F6D9D9",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginLeft: "auto",
  },
  teksBadgeDiskon: {
    color: "#C93636",
    fontSize: 11,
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
    fontSize: 13,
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
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
    paddingTop: 6,
    minHeight:5,
  },
  toko: {
    flex: 1,
    minWidth: 0,
    color: colors.textStrong,
    fontSize: 12,
    fontWeight: "700",
  },
  rating: { flexDirection: "row", alignItems: "center", gap: 3, flexShrink: 0 },
  ratingTeks: { color: colors.textStrong, fontSize: 12, fontWeight: "800" },
  jumlahUlasan: { color: colors.textSoft, fontSize: 8 },
});
