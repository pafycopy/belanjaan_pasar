import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import Button from "@/components/ui/button";
import { colors, spacing } from "@/theme";

const GAMBAR = require("../../../assets/images/keranjang/empty-cart2.svg");

export default function KeranjangKosong({ onBelanja }: { onBelanja: () => void }) {
  return (
    <View style={styles.wrap}>
      <Image source={GAMBAR} style={styles.gambar} contentFit="contain" />
      <Text style={styles.judul}>Keranjangmu masih kosong</Text>
      <Text style={styles.pesan}>Yuk, isi dengan belanjaan pilihan dari pasar.</Text>
      <Button label="Mulai Belanja" icon="basket-outline" size="md" onPress={onBelanja} style={styles.tombol} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingBottom: spacing.lg, paddingHorizontal: spacing.xl },
  gambar: { width: 180, height: 184 },
  judul: { fontSize: 17, fontWeight: "800", color: colors.textStrong, textAlign: "center", marginTop: spacing.md },
  pesan: { fontSize: 13, lineHeight: 19, color: colors.muted, textAlign: "center", marginTop: 6 },
  tombol: { marginTop: spacing.lg, paddingHorizontal: spacing.xl },
});