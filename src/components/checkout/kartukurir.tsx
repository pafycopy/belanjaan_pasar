import { StyleSheet, Text, View } from "react-native";
import Radio from "@/components/ui/radio";
import { TarifOngkir } from "@/data/keranjang";
import { colors, radius, spacing } from "@/theme";
import { formatHarga } from "@/utils/produk";

type Props = {
  antar: boolean;
  tarif: TarifOngkir | null;
  potongan?: number; // dari voucher gratis ongkir
  pesan?: string; // status hitung ongkir
};

export default function KartuKurir({
  antar,
  tarif,
  potongan = 0,
  pesan,
}: Props) {
  return (
    <View style={styles.kartu}>
      <Text style={styles.judul}>Opsi Pengiriman</Text>

      {tarif ? (
        <View style={styles.opsi}>
          <Radio dipilih />
          <View style={styles.info}>
            <Text style={styles.nama}>Driver Belanjaan Pasar</Text>
            <Text style={styles.ket}>{tarif.label}</Text>
          </View>
          <View style={styles.kanan}>
            {potongan > 0 ? (
              <Text style={styles.coret}>{formatHarga(tarif.tarif)}</Text>
            ) : null}
            <Text style={styles.harga}>
              {potongan >= tarif.tarif
                ? "Gratis"
                : formatHarga(tarif.tarif - potongan)}
            </Text>
          </View>
        </View>
      ) : (
        <Text style={styles.ket}>
          {antar
            ? (pesan ?? "Pilih alamat pengantaran dulu.")
            : "Tidak perlu driver karena pesanan diambil di toko."}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  judul: { fontSize: 14, fontWeight: "700", color: colors.text },
  opsi: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
  },
  info: { flex: 1 },
  nama: { fontSize: 13, fontWeight: "700", color: colors.text },
  ket: { fontSize: 12, color: colors.muted },
  harga: { fontSize: 14, fontWeight: "700", color: colors.dark },
  kanan: { alignItems: "flex-end" },
  coret: {
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: "line-through",
  },
});
