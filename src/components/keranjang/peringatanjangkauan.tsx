import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme";
import { BATAS_JARAK_KM, PASAR } from "@/data/pasar";
import { formatKm } from "@/utils/jarak";

type Props = { jarakKm: number; onUbah: () => void };

// Pemberitahuan: alamat pengantaran di luar jangkauan, jadi checkout dikunci
export default function PeringatanJangkauan({ jarakKm, onUbah }: Props) {
  return (
    <View style={styles.kotak}>
      <Ionicons name="alert-circle" size={20} color={colors.danger} />
      <View style={styles.isi}>
        <Text style={styles.judul}>Lokasi Anda berada di luar jangkauan kami</Text>
        <Text style={styles.pesan}>
          Alamat pengantaran berjarak {formatKm(jarakKm)} km dari {PASAR.nama} (maks.{" "}
          {formatKm(BATAS_JARAK_KM)} km), sehingga belum bisa checkout. Ganti ke alamat yang lebih dekat.
        </Text>
        <Pressable onPress={onUbah} hitSlop={6}>
          <Text style={styles.ubah}>Ubah Alamat</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kotak: {
    flexDirection: "row", gap: spacing.sm, backgroundColor: colors.dangerSoft,
    borderRadius: radius.lg, padding: spacing.md,
  },
  isi: { flex: 1, gap: 4 },
  judul: { fontSize: 13, fontWeight: "800", color: colors.danger },
  pesan: { fontSize: 12, lineHeight: 17, color: colors.text },
  ubah: { fontSize: 12, fontWeight: "800", color: colors.dark, marginTop: 2 },
});
