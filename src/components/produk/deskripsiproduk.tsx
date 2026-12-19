import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";

const BARIS_RINGKAS = 4;
const PANJANG_BUTUH_LIPAT = 140; // teks lebih pendek dari ini tidak perlu "Lihat Selengkapnya"

// Kartu deskripsi yang bisa dilipat, dengan "Lihat Selengkapnya" untuk teks panjang
export default function DeskripsiProduk({ teks }: { teks: string }) {
  const [terbuka, setTerbuka] = useState(true);
  const [penuh, setPenuh] = useState(false);
  const panjang = teks.length > PANJANG_BUTUH_LIPAT;

  return (
    <View style={styles.kartu}>
      <Pressable style={styles.header} onPress={() => setTerbuka((v) => !v)} hitSlop={8}>
        <View style={styles.judulWrap}>
          <Ionicons name="document-text-outline" size={18} color={colors.primaryDeep} />
          <Text style={styles.judul}>{TEKS.produk.deskripsi}</Text>
        </View>
        <Ionicons name={terbuka ? "chevron-up" : "chevron-down"} size={20} color={colors.textSoft} />
      </Pressable>

      {terbuka ? (
        <>
          <Text style={styles.isi} numberOfLines={penuh ? undefined : BARIS_RINGKAS}>
            {teks}
          </Text>
          {panjang ? (
            <Pressable onPress={() => setPenuh((v) => !v)} hitSlop={8}>
              <Text style={styles.lihat}>
                {penuh ? TEKS.produk.lihatSedikit : TEKS.produk.lihatSelengkapnya}
              </Text>
            </Pressable>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: { backgroundColor: colors.white, borderRadius: radius.card, padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  judulWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  judul: { fontSize: 15, fontWeight: "800", color: colors.textStrong },
  isi: { fontSize: 13, lineHeight: 20, color: colors.text },
  lihat: { fontSize: 13, fontWeight: "700", color: colors.primaryDeep },
});