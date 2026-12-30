import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { VoucherOtomatis } from "@/services/voucherotomatis";
import { colors, radius, spacing } from "@/theme";
import { formatHarga } from "@/utils/produk";

type Props = { voucher: VoucherOtomatis; memuat: boolean; onGanti: () => void };

export default function KartuVoucherDipakai({ voucher, memuat, onGanti }: Props) {
  const dipakai = [voucher.belanja, voucher.ongkir].filter((v) => v !== undefined);

  return (
    <Pressable style={styles.kartu} onPress={onGanti}>
      <View style={styles.heading}>
        <Ionicons name="pricetag" size={18} color={colors.dark} />
        <Text style={styles.judul}>Voucher</Text>
        <Text style={styles.ganti}>Ganti</Text>
      </View>

      {memuat ? (
        <ActivityIndicator color={colors.primary} />
      ) : dipakai.length === 0 ? (
        <Text style={styles.kosong}>Belum ada voucher yang dipakai.</Text>
      ) : (
        dipakai.map((v) => (
          <View key={v.id} style={styles.baris}>
            <Text style={styles.nama} numberOfLines={1}>{v.nama}</Text>
            <Text style={styles.potongan}>-{formatHarga(v.potongan)}</Text>
          </View>
        ))
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kartu: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  heading: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  judul: { flex: 1, fontSize: 14, fontWeight: "700", color: colors.text },
  ganti: { fontSize: 12, fontWeight: "700", color: colors.dark },
  kosong: { fontSize: 12, color: colors.muted },
  baris: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  nama: { flex: 1, fontSize: 13, fontWeight: "600", color: colors.text },
  potongan: { fontSize: 13, fontWeight: "800", color: colors.primary },
});