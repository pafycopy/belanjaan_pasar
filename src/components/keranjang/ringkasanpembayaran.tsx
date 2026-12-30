import { StyleSheet, Text, View } from "react-native";
import Button from "@/components/ui/button";
import { colors, spacing } from "@/theme";
import { TEKS } from "@/data/teks";
import { formatHarga } from "@/utils/produk";

type Props = {
  total?: number; // kosong = belum ada produk dipilih: total disembunyikan, diganti petunjuk
  label: string; // teks tombol, mis. "Checkout (2)" atau "Bayar"
  onPress: () => void;
  disabled?: boolean;
  hargaAsli?: number;
  catatan?: string[];
};

// Isi bar bawah: total di kiri, tombol aksi di kanan (latar bar disediakan FooterBar)
export default function RingkasanPembayaran({
  total,
  label,
  onPress,
  disabled,
  hargaAsli,
  catatan,
}: Props) {
  const T = TEKS.keranjang.ringkasan;

  return (
    <View style={styles.wrap}>
      <View style={styles.kiri}>
        {total !== undefined ? (
          <>
            <Text style={styles.label}>{T.total}</Text>
            <View style={styles.barisTotal}>
              <Text style={styles.total}>{formatHarga(total)}</Text>
              {hargaAsli !== undefined ? (
                <Text style={styles.coret}>{formatHarga(hargaAsli)}</Text>
              ) : null}
            </View>
            {catatan?.map((teks) => (
              <Text key={teks} style={styles.voucher} numberOfLines={1}>
                {teks}
              </Text>
            ))}
          </>
        ) : (
          <Text style={styles.petunjuk}>{T.belumDipilih}</Text>
        )}
      </View>

      <Button
        label={label}
        size="md"
        onPress={onPress}
        disabled={disabled}
        style={styles.tombol}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  kiri: { flex: 1 },
  label: { fontSize: 11, color: colors.muted },
  total: { fontSize: 18, fontWeight: "800", color: colors.dark, marginTop: 2 },
  petunjuk: { fontSize: 12, color: colors.muted },
  tombol: { minWidth: 110 },
  barisTotal: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: 6,
  },
  coret: {
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: "line-through",
  },
  voucher: { fontSize: 11, color: colors.primary, fontWeight: "600" },
});
