import { StyleSheet, Text } from "react-native";
import { SATUAN_BAWAAN } from "@/data/produk";
import { colors } from "@/theme";

// Tulisan "/kg", "/ikat", dst. Ditaruh DI DALAM <Text> harga.
export default function PerSatuan({ satuan }: { satuan?: string }) {
  const teks = satuan?.trim().toLowerCase() || SATUAN_BAWAAN;
  return <Text style={styles.teks}>/{teks}</Text>;
}

const styles = StyleSheet.create({
  teks: { fontSize: 12, fontWeight: "500", color: colors.muted },
});