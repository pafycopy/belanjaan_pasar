import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { SATUAN_BAWAAN } from "@/data/produk";
import { TEKS } from "@/data/teks";
import { formatSisaWaktu, useHitungMundur } from "@/hooks/usehitungmundur";
import { formatJumlahTerjual } from "@/utils/terlaris";
import { colors, radius, spacing } from "@/theme";
import { Produk } from "@/types/produk";
import {
  adaPromo,
  formatHarga,
  hematRupiah,
  persenDiskonProduk,
} from "@/utils/produk";
import PerSatuan from "@/components/produk/persatuan";
import { Image } from "expo-image";

type Props = {
  produk: Produk;
  favorit: boolean;
  onToggleFavorit: () => void;
};

const LATAR_DISKON = "#fbcaca"; // merah muda untuk tag diskon

function formatBerat(gram: number): string {
  if (gram >= 1000) return `${String(gram / 1000).replace(".", ",")} Kg`;
  return `${gram} g`;
}

// Kartu info yang sedikit menimpa foto hero. Susunan dari atas ke bawah:
// 1) tag kategori + diskon (kiri), rating besar (kanan)
// 2) nama + favorit
// 3) harga + harga coret (kiri), stok (kanan)
// 4) hemat (kiri), hitung mundur promo (kanan)
// 5) chip berat (kiri), nama pasar (kanan)
export default function InfoProduk({
  produk,
  favorit,
  onToggleFavorit,
}: Props) {
  const skalaHati = useRef(new Animated.Value(1)).current;
  const terjual = produk.terjual ?? 0;
  const promo = adaPromo(produk);
  const persen = persenDiskonProduk(produk);
  const sisa = useHitungMundur(promo ? produk.promoBerakhirPada : undefined);

  const rating = produk.ratingRata ?? 0;
  const jumlahRating = produk.jumlahRating ?? 0;
  const adaRating = jumlahRating > 0 && rating > 0;
  const satuan = produk.satuan ?? SATUAN_BAWAAN;

  const tekanFavorit = () => {
    skalaHati.setValue(0.6);
    Animated.spring(skalaHati, {
      toValue: 1,
      friction: 3,
      tension: 140,
      useNativeDriver: true,
    }).start();
    onToggleFavorit();
  };

  return (
    <View style={styles.kartu}>
      {/* 1. tag kiri, rating kanan */}
      <View style={styles.barisAtas}>
        <View style={styles.tagKiri}>
          {produk.namaKategori ? (
            <View style={styles.tagKategori}>
              <Text style={styles.teksKategori}>{produk.namaKategori}</Text>
            </View>
          ) : null}
          {persen > 0 ? (
            <View style={styles.tagDiskon}>
              <Text style={styles.teksDiskon}>Diskon {persen} %</Text>
            </View>
          ) : null}
        </View>

        {terjual > 0 ? (
          <View style={styles.tagTerjual}>
            <Text style={styles.teksTerjual}>
              Terjual {formatJumlahTerjual(terjual)}
            </Text>
          </View>
        ) : null}

        <View style={styles.rating}>
          <Image
            source={require("../../../assets/icon/rating.svg")}
            style={adaRating ? styles.ikonRating : styles.ikonRatingKecil}
            contentFit="contain"
          />
          {adaRating ? (
            <Text style={styles.angkaRating}>{rating.toFixed(1)}</Text>
          ) : (
            <Text style={styles.teksPudar}>Belum ada ulasan</Text>
          )}
        </View>
      </View>

      {/* 2. nama + favorit */}
      <View style={styles.barisNama}>
        <Text style={styles.nama}>{produk.nama}</Text>
        <Pressable
          onPress={tekanFavorit}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            favorit ? "Hapus dari favorit" : "Tambah ke favorit"
          }
        >
          <Animated.View style={{ transform: [{ scale: skalaHati }] }}>
            <Ionicons
              name={favorit ? "heart" : "heart-outline"}
              size={26}
              color={colors.danger}
            />
          </Animated.View>
        </Pressable>
      </View>

      {produk.ringkas?.length ? (
        <View>
          {produk.ringkas.map((teks) => (
            <Text key={teks} style={styles.ringkas}>
              {teks}
            </Text>
          ))}
        </View>
      ) : null}

      {/* 3. harga kiri, stok kanan */}
      <View style={styles.barisHarga}>
        <View style={styles.hargaKiri}>
          <Text style={styles.harga}>
            {formatHarga(produk.harga)}
            <PerSatuan satuan={produk.satuan} />
          </Text>
          {promo && produk.hargaCoret ? (
            <Text style={styles.hargaCoret}>
              {formatHarga(produk.hargaCoret)}
            </Text>
          ) : null}
        </View>
        {produk.stok != null ? (
          <View style={styles.stok}>
            <Ionicons name="cart" size={18} color={colors.green} />
            <Text style={styles.teksStok}>
              {TEKS.produk.stok(produk.stok, satuan)}
            </Text>
          </View>
        ) : null}
      </View>

      {promo ? (
        <View style={styles.barisPromo}>
          <Text style={styles.teksHemat}>
            Hemat {formatHarga(hematRupiah(produk))}
          </Text>
          {sisa && !sisa.habis ? (
            <View style={styles.pillWaktu}>
              <Ionicons
                name="time-outline"
                size={16}
                color={colors.textStrong}
              />
              <Text style={styles.teksWaktu}>
                Berakhir {formatSisaWaktu(sisa)}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* 5. chip berat kiri, pasar kanan */}
      {produk.beratBersihGram || produk.beratHidupGram || produk.toko ? (
        <View style={styles.barisBerat}>
          <View style={styles.chipKiri}>
            {produk.beratBersihGram ? (
              <View style={styles.chipBerat}>
                <Text style={styles.teksChip}>
                  Berat Bersih {formatBerat(produk.beratBersihGram)}
                </Text>
              </View>
            ) : null}
            {produk.beratHidupGram ? (
              <View style={styles.chipBerat}>
                <Text style={styles.teksChip}>
                  Berat Hidup {formatBerat(produk.beratHidupGram)}
                </Text>
              </View>
            ) : null}
          </View>
          {produk.toko ? <Text style={styles.pasar}>{produk.toko}</Text> : null}
        </View>
      ) : null}

      {produk.beratHidupGram ? (
        <Text style={styles.catatanBerat}>
          Berat hidup adalah berat sebelum dipotong dan dibersihkan. Berat
          bersih adalah berat yang Anda terima.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: {
    backgroundColor: colors.white,
    marginTop: -24,
    padding: spacing.lg,
    gap: spacing.md,
  },

  // 1. tag + rating
  barisAtas: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  tagKiri: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  tagKategori: {
    backgroundColor: colors.mintFade,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  teksKategori: { fontSize: 13, fontWeight: "700", color: colors.primaryDeep },
  tagDiskon: {
    backgroundColor: LATAR_DISKON,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  teksDiskon: { fontSize: 13, fontWeight: "700", color: colors.danger },
  rating: { flexDirection: "row", alignItems: "center", gap: 8 },
  angkaRating: { fontSize: 24, fontWeight: "700", color: colors.textStrong },
  teksPudar: { fontSize: 12, color: colors.textSoft },

  // 2. nama
  barisNama: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  nama: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: colors.textStrong,
    lineHeight: 28,
  },
  ringkas: { fontSize: 13, lineHeight: 19, color: colors.textSoft },

  // 3. harga + stok
  barisHarga: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  hargaKiri: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 8,
  },
  harga: { fontSize: 26, fontWeight: "800", color: colors.dark },
  hargaCoret: {
    fontSize: 16,
    color: colors.placeholder,
    textDecorationLine: "line-through",
  },
  stok: { flexDirection: "row", alignItems: "center", gap: 6 },
  teksStok: { fontSize: 14, color: colors.textSoft },

  // 4. hemat + hitung mundur
  barisPromo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  teksHemat: { fontSize: 14, fontWeight: "700", color: colors.primaryDeep },
  pillWaktu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.goldFade,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  teksWaktu: { fontSize: 13, fontWeight: "700", color: colors.textStrong },
  barisTerjual: { flexDirection: "row", alignItems: "center", gap: 5 },

  // 5. berat + pasar
  barisBerat: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  chipKiri: { flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chipBerat: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  teksChip: { fontSize: 12, fontWeight: "500", color: colors.textSoft },
  pasar: {
    flexShrink: 0,
    maxWidth: "40%",
    fontSize: 12,
    fontWeight: "800",
    color: colors.textStrong,
    textAlign: "right",
  },
  catatanBerat: { fontSize: 12, lineHeight: 18, color: colors.muted },
  tagTerjual: {
    backgroundColor: colors.mintFade,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  teksTerjual: { fontSize: 12, fontWeight: "500", color: colors.textSoft },
  ikonRating: { width: 30, height: 30 },
  ikonRatingKecil: { width: 18, height: 18 },
});
