import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PemisahTiket from "@/components/voucher/pemisahtiket";
import { OpsiVoucher } from "@/services/voucherotomatis";
import { alpha, colors, spacing } from "@/theme";
import { Voucher } from "@/types/voucher";
import { formatHarga } from "@/utils/produk";
import { teksBerlaku, waktuKedaluwarsa } from "@/utils/voucher";

type Props = {
  opsi: OpsiVoucher;
  voucher?: Voucher; // data lengkap dari "Voucher Saya"
  dipilih: boolean;
  sekarang: number;
  onPilih: () => void;
};

// Kupon hijau seperti di tab "Voucher Saya", tombol "Pakai" diganti radio
export default function KuponPilih({
  opsi,
  voucher,
  dipilih,
  sekarang,
  onPilih,
}: Props) {
  const bisa = opsi.potongan > 0;

  return (
    <Pressable
      onPress={onPilih}
      disabled={!bisa}
      accessibilityRole="radio"
      accessibilityState={{ checked: dipilih, disabled: !bisa }}
    >
      <LinearGradient
        colors={
          bisa
            ? [colors.heroB, colors.couponMid, colors.heroB]
            : [
                colors.couponInactive,
                colors.couponInactiveLight,
                colors.couponInactive,
              ]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <Text style={styles.judul}>{voucher?.judulKupon ?? opsi.nama}</Text>
        {voucher?.syaratKupon ? (
          <Text style={styles.syarat}>{voucher.syaratKupon}</Text>
        ) : null}

        <View style={styles.pemisah}>
          <PemisahTiket warnaGaris={alpha.white45} />
        </View>

        <View style={styles.bawah}>
          <View style={styles.info}>
            <Text style={styles.hemat}>
              {bisa ? `Hemat ${formatHarga(opsi.potongan)}` : opsi.alasan}
            </Text>
            {voucher ? (
              <Text style={styles.berlaku}>
                {teksBerlaku(waktuKedaluwarsa(voucher), sekarang)}
              </Text>
            ) : null}
          </View>
          {bisa ? (
            <View style={[styles.tombol, dipilih && styles.tombolTerpilih]}>
              {dipilih ? (
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={colors.brown}
                />
              ) : null}
              <Text
                style={[
                  styles.tombolTeks,
                  dipilih && styles.tombolTeksTerpilih,
                ]}
              >
                {dipilih ? "Terpilih" : "Pilih"}
              </Text>
            </View>
          ) : null}
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tombol: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 92,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
  tombolTerpilih: { backgroundColor: colors.gold },
  tombolTeks: { fontSize: 13, fontWeight: "800", color: colors.dark },
  tombolTeksTerpilih: { color: colors.brown },
  card: { borderRadius: 14, padding: spacing.lg, gap: 6 },
  judul: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: "800",
    color: colors.white,
  },
  syarat: { fontSize: 12, color: alpha.white85 },
  pemisah: { marginTop: 6 },
  bawah: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  info: { flex: 1, gap: 2 },
  hemat: { fontSize: 13, fontWeight: "800", color: colors.white },
  berlaku: { fontSize: 11, fontWeight: "700", color: alpha.white85 },
});
