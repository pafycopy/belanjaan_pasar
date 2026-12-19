import { StyleSheet, Text, View } from "react-native";
import Bintang from "@/components/produk/ulasan/bintang";
import { colors, radius, spacing } from "@/theme";
import { RingkasanUlasan } from "@/types/ulasan";

const URUTAN = [5, 4, 3, 2, 1] as const;

// Angka rata-rata besar di kiri, grafik sebaran bintang di kanan.
export default function PapanRingkasan({ ringkasan }: { ringkasan: RingkasanUlasan }) {
  return (
    <View style={styles.kartu}>
      <View style={styles.kiri}>
        <Text style={styles.angka}>{ringkasan.rataRata.toFixed(1)}</Text>
        <Bintang nilai={ringkasan.rataRata} ukuran={15} />
        <Text style={styles.jumlah}>{ringkasan.jumlah} ulasan</Text>
      </View>

      <View style={styles.kanan}>
        {URUTAN.map((b) => {
          const total = ringkasan.sebaran[b];
          const persen = ringkasan.jumlah > 0 ? (total / ringkasan.jumlah) * 100 : 0;
          return (
            <View key={b} style={styles.barisBar}>
              <Text style={styles.labelBintang}>{b}</Text>
              <View style={styles.jalur}>
                <View style={[styles.isi, { width: `${persen}%` }]} />
              </View>
              <Text style={styles.total}>{total}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  kiri: { alignItems: "center", gap: 4, minWidth: 84 },
  angka: { fontSize: 38, fontWeight: "800", color: colors.textStrong, lineHeight: 44 },
  jumlah: { fontSize: 11, color: colors.muted },
  kanan: { flex: 1, gap: 5 },
  barisBar: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  labelBintang: { width: 10, fontSize: 11, fontWeight: "700", color: colors.textSoft },
  jalur: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.fieldBg, overflow: "hidden" },
  isi: { height: 6, borderRadius: 3, backgroundColor: colors.gold },
  total: { width: 24, textAlign: "right", fontSize: 11, color: colors.muted },
});