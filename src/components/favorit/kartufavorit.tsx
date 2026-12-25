import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GambarProduk from "@/components/produk/gambarproduk";
import PerSatuan from "@/components/produk/persatuan";
import Button from "@/components/ui/button";
import { SATUAN_BAWAAN } from "@/data/produk";
import { TEKS } from "@/data/teks";
import type { ProdukFavorit } from "@/services/favoritrepository";
import { colors, radius, spacing } from "@/theme";
import { formatBerat } from "@/utils/keranjang";
import { adaPromo, formatHarga, hematRupiah } from "@/utils/produk";

type Props = {
  produk: ProdukFavorit;
  namaPasar?: string;
  onDetail: () => void;
  onHapus: () => void;
};

// Warna dan teks label stok
function statusStok(produk: ProdukFavorit, namaPasar?: string) {
  const satuan = produk.satuan ?? SATUAN_BAWAAN;
  const stok = produk.stok ?? 0;
  if (!produk.tersedia)
    return {
      teks: `Tidak tersedia di ${namaPasar ?? "pasar ini"}`,
      latar: colors.surface,
      warna: colors.muted,
    };
  if (stok <= 0)
    return {
      teks: "Stok habis",
      latar: colors.dangerSoft,
      warna: colors.dangerDark,
    };
  if (stok <= 5)
    return {
      teks: `Sisa ${stok} ${satuan}`,
      latar: colors.goldSoft,
      warna: colors.brown,
    };
  return {
    teks: `Stok ${stok} ${satuan}`,
    latar: colors.primarySoft,
    warna: colors.dark,
  };
}

export default function KartuFavorit({
  produk,
  namaPasar,
  onDetail,
  onHapus,
}: Props) {
  const habis = produk.tersedia && (produk.stok ?? 0) <= 0;
  const promo = produk.tersedia && adaPromo(produk);
  const status = statusStok(produk, namaPasar);
  const berat = produk.beratBersihGram
    ? formatBerat(produk.beratBersihGram)
    : "";

  return (
    <View style={styles.card}>
      <View style={styles.atas}>
        <GambarProduk
          gambar={produk.gambar}
          style={[styles.gambar, !produk.tersedia && styles.pudar]}
          fit="contain"
          habis={habis}
        />

        <View style={styles.info}>
          <View style={styles.barisAtas}>
            <Text style={styles.kategori} numberOfLines={1}>
              {produk.kategori}
            </Text>
            <Ionicons
              name="heart"
              size={18}
              color={colors.danger}
              accessibilityLabel={TEKS.favorit.penandaFavorit}
            />
            <Pressable
              onPress={onHapus}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={TEKS.favorit.hapusAksesibilitas}
            >
              <Ionicons name="close" size={18} color={colors.muted} />
            </Pressable>
          </View>

          <Text style={styles.nama} numberOfLines={2}>
            {produk.nama}
          </Text>

          <View style={styles.baris}>
            <Ionicons name="star" size={12} color={colors.gold} />
            <Text style={styles.ulasan}>
              {produk.jumlahRating
                ? `${(produk.ratingRata ?? 0).toFixed(1)} (${produk.jumlahRating} ulasan)`
                : "Belum ada ulasan"}
            </Text>
          </View>

          {produk.tersedia ? (
            <View style={styles.baris}>
              <Text style={styles.harga}>
                {formatHarga(produk.harga)}
                <PerSatuan satuan={produk.satuan} />
              </Text>
              {promo ? (
                <Text style={styles.diskon}>-{produk.persenDiskon}%</Text>
              ) : null}
            </View>
          ) : null}

          {promo ? (
            <View style={styles.baris}>
              <Text style={styles.coret}>
                {formatHarga(produk.hargaCoret ?? 0)}
              </Text>
              <Text style={styles.hemat}>
                Hemat {formatHarga(hematRupiah(produk))}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.label}>
        {berat ? (
          <View style={[styles.chip, styles.chipBerat]}>
            <Ionicons name="scale-outline" size={12} color={colors.textSoft} />
            <Text style={styles.chipTeks}>{berat}</Text>
          </View>
        ) : null}
      </View>

      <Button
        label={TEKS.favorit.lihatDetail}
        size="sm"
        onPress={onDetail}
        disabled={!produk.tersedia}
        style={styles.tombol}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  atas: { flexDirection: "row", gap: spacing.md },
  gambar: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    backgroundColor: colors.tint,
  },
  pudar: { opacity: 0.4 },
  info: { flex: 1, minWidth: 0, gap: 1, marginTop: -2 },
  barisAtas: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginBottom: -4,
  },
  kategori: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  nama: {
    color: colors.textStrong,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "700",
  },
  baris: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  ulasan: { color: colors.textSoft, fontSize: 11 },
  harga: { color: colors.primary, fontSize: 17, fontWeight: "800" },
  diskon: {
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    fontSize: 10,
    fontWeight: "700",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  coret: {
    color: colors.muted,
    fontSize: 11,
    textDecorationLine: "line-through",
  },
  hemat: { color: colors.primary, fontSize: 11, fontWeight: "600" },
  label: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  chipBerat: { backgroundColor: colors.surface },
  titik: { width: 6, height: 6, borderRadius: 3 },
  chipTeks: { color: colors.textSoft, fontSize: 11, fontWeight: "600" },
  tombol: { height: 38, borderRadius: radius.md, alignSelf: "stretch" },
});
