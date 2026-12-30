import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { TransaksiPoin } from "@/types/poin";
import { formatRibuan } from "@/utils/angka";
import { formatWaktuLengkapWib } from "@/utils/waktu";

const IKON = {
  daily_checkin: "calendar-outline",
  review_reward: "star-outline",
  voucher_redeem: "gift-outline",
  refund: "refresh-outline",
  adjustment: "construct-outline",
} as const;

export default function ItemRiwayatPoin({ item }: { item: TransaksiPoin }) {
  const T = TEKS.poin.daftarRiwayat;
  const masuk = item.jumlah >= 0;
  const warna = masuk ? colors.primary : colors.danger;

  return (
    <View style={styles.kartu}>
      <View style={[styles.ikon, { backgroundColor: masuk ? colors.primarySoft : colors.dangerSoft }]}>
        <Ionicons name={IKON[item.tipe] ?? "ellipse-outline"} size={20} color={warna} />
      </View>

      <View style={styles.info}>
        <Text style={styles.judul}>{T.tipe[item.tipe] ?? item.tipe}</Text>
        {item.catatan ? <Text style={styles.catatan} numberOfLines={2}>{item.catatan}</Text> : null}
        <Text style={styles.waktu}>{formatWaktuLengkapWib(item.waktu)}</Text>
      </View>

      <View style={styles.kanan}>
        <Text style={[styles.jumlah, { color: warna }]}>
          {masuk ? "+" : "-"}{formatRibuan(Math.abs(item.jumlah))}
        </Text>
        <Text style={styles.saldo}>{T.saldo(formatRibuan(item.saldo))}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
  },
  ikon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  info: { flex: 1, minWidth: 0 },
  judul: { fontSize: 14, fontWeight: "700", color: colors.text },
  catatan: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  waktu: { fontSize: 11, color: colors.muted, marginTop: 3 },
  kanan: { alignItems: "flex-end" },
  jumlah: { fontSize: 16, fontWeight: "800" },
  saldo: { fontSize: 11, color: colors.muted, marginTop: 2 },
});