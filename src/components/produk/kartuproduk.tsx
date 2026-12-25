import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GambarProduk from "@/components/produk/gambarproduk";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { Produk } from "@/types/produk";
import { adaPromo, formatHarga, hematRupiah } from "@/utils/produk";
import { useRef } from "react";
import PerSatuan from "@/components/produk/persatuan";
import { stokHabis } from "@/utils/keranjang";

export const LEBAR_KARTU_GESER = 190;

type Props = {
  produk: Produk;
  onPress: () => void;
  favorit?: boolean;
  onToggleFavorit?: () => void;
  style?: StyleProp<ViewStyle>;
};

const LATAR_DISKON = "#fbcaca";

export default function KartuProduk({
  produk,
  onPress,
  favorit = false,
  onToggleFavorit,
  style,
}: Props) {
  const skalaHati = useRef(new Animated.Value(1)).current;

  const tekanFavorit = () => {
    skalaHati.setValue(0.6);
    Animated.spring(skalaHati, {
      toValue: 1,
      friction: 3,
      tension: 140,
      useNativeDriver: true,
    }).start();
    onToggleFavorit?.();
  };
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
        habis={stokHabis(produk)}
      />

      <View style={styles.barisNama}>
        <Text style={styles.nama} numberOfLines={2}>
          {produk.nama}
        </Text>
        {onToggleFavorit ? (
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              tekanFavorit();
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
            <Animated.View
              style={[
                styles.lingkarHati,
                favorit && styles.lingkarHatiAktif,
                { transform: [{ scale: skalaHati }] },
              ]}
            >
              <Ionicons
                name={favorit ? "heart" : "heart-outline"}
                size={20}
                color={favorit ? colors.danger : colors.textSoft}
              />
            </Animated.View>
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
            <PerSatuan satuan={produk.satuan} />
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
    borderRadius: radius.card,
    padding: spacing.sm,
    marginBottom: spacing.md,
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  ditekan: { transform: [{ scale: 0.97 }] },
  badgeDiskon: {
    flexShrink: 0,
    backgroundColor: LATAR_DISKON,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: "auto",
  },
  teksBadgeDiskon: {
    color: colors.danger,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
  },
  lingkarHati: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  lingkarHatiAktif: { backgroundColor: colors.dangerSoft },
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
  bagianHarga: {},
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
    minHeight: 5,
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
