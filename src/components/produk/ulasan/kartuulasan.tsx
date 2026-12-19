import { StyleSheet, Text, View } from "react-native";
import Bintang from "@/components/produk/ulasan/bintang";
import { colors, radius, spacing } from "@/theme";
import { UlasanProduk } from "@/types/ulasan";
import { inisialNama, waktuUlasan } from "@/utils/ulasan";

export default function KartuUlasan({ ulasan }: { ulasan: UlasanProduk }) {
  return (
    <View style={styles.kartu}>
      <View style={styles.atas}>
        <View style={styles.avatar}>
          <Text style={styles.inisial}>{inisialNama(ulasan.nama)}</Text>
        </View>
        <View style={styles.identitas}>
          <Text style={styles.nama} numberOfLines={1}>
            {ulasan.nama}
          </Text>
          <Bintang nilai={ulasan.rating} ukuran={13} />
        </View>
        <Text style={styles.waktu}>{waktuUlasan(ulasan.dibuatPada)}</Text>
      </View>

      {ulasan.komentar ? <Text style={styles.komentar}>{ulasan.komentar}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  atas: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  inisial: { fontSize: 16, fontWeight: "800", color: colors.primaryDeep },
  identitas: { flex: 1, gap: 3 },
  nama: { fontSize: 13, fontWeight: "700", color: colors.textStrong },
  waktu: { fontSize: 11, color: colors.muted },
  komentar: { fontSize: 13, lineHeight: 20, color: colors.text },
});