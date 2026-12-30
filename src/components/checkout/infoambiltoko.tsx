import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme";

const LANGKAH = [
  "Selesaikan pembayaran dan tunggu sampai terverifikasi.",
  "Datang ke kios, lalu tunjukkan nomor invoice kamu.",
  "Periksa belanjaanmu sebelum dibawa pulang.",
];

export default function InfoAmbilToko({ pasarNama }: { pasarNama?: string }) {
  return (
    <View style={styles.kartu}>
      <View style={styles.heading}>
        <Ionicons name="storefront" size={18} color={colors.dark} />
        <Text style={styles.judul}>Ambil di Toko</Text>
      </View>

      <View style={styles.kotak}>
        <Text style={styles.pasar}>{pasarNama ?? "Pasar tempat kamu belanja"}</Text>
        <Text style={styles.teks}>Kamu mengambil sendiri pesanan ini, jadi tidak ada ongkos kirim.</Text>

        {LANGKAH.map((langkah, i) => (
          <View key={langkah} style={styles.baris}>
            <Text style={styles.nomor}>{i + 1}.</Text>
            <Text style={[styles.teks, styles.flex]}>{langkah}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  heading: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  judul: { fontSize: 14, fontWeight: "700", color: colors.text },
  kotak: { backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  pasar: { fontSize: 13, fontWeight: "700", color: colors.text },
  baris: { flexDirection: "row", gap: 6 },
  nomor: { fontSize: 12, fontWeight: "700", color: colors.dark },
  teks: { fontSize: 12, lineHeight: 18, color: colors.muted },
  flex: { flex: 1 },
});