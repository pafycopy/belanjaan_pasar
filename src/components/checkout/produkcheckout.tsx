import { useState } from "react";
import GambarProduk from "@/components/produk/gambarproduk";
import { colors, radius, spacing } from "@/theme";
import { BarisKeranjang, formatKg } from "@/utils/keranjang";
import { formatHarga } from "@/utils/produk";
import { formatJumlah } from "@/utils/angka";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import EditCatatan from "@/components/keranjang/editcatatan";
import { useKeranjang } from "@/context/keranjang";
import { TEKS } from "@/data/teks";

type Props = { baris: readonly BarisKeranjang[] };

function formatBerat(gram: number): string {
  if (gram >= 1000) return `${formatKg(gram / 1000)} kg`;
  return `${gram} g`;
}

export default function ProdukCheckout({ baris }: Props) {
  const { ubahCatatan } = useKeranjang();
  const [diedit, setDiedit] = useState<{
    uid: string;
    nama: string;
    catatan: string;
  } | null>(null);
  return (
    <View style={styles.kartu}>
      <Text style={styles.judul}>Ringkasan Pesanan</Text>
      <View style={styles.daftar}>
        {baris.map(({ item, produk }) => {
          const berat = (produk.beratBersihGram ?? 0) * item.jumlah;
          const catatan = item.catatan?.trim();
          return (
            <View key={item.uid} style={styles.itemKartu}>
              <View style={styles.atas}>
                <GambarProduk
                  gambar={produk.gambar}
                  style={styles.gambar}
                  fit="contain"
                />
                <View style={styles.info}>
                  <Text style={styles.nama}>{produk.nama}</Text>
                  <Text style={styles.detail}>
                    {formatJumlah(item.jumlah)} {produk.satuan ?? "pcs"} ·{" "}
                    {formatBerat(Math.round(berat))}
                  </Text>
                  <Text style={styles.harga}>
                    {formatHarga(item.hargaSatuan * item.jumlah)}
                  </Text>
                </View>
              </View>

              <View style={styles.catatan}>
                <Ionicons
                  name="reader-outline"
                  size={13}
                  color={catatan ? colors.dark : colors.muted}
                />
                <Text
                  style={[styles.catatanTeks, !catatan && styles.catatanKosong]}
                >
                  {catatan || TEKS.keranjang.tanpaCatatan}
                </Text>
                <Pressable
                  onPress={() =>
                    setDiedit({
                      uid: item.uid,
                      nama: produk.nama,
                      catatan: item.catatan ?? "",
                    })
                  }
                  hitSlop={10}
                  accessibilityRole="button"
                >
                  <Text style={styles.edit}>Edit</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>
      {diedit ? (
        <EditCatatan
          namaProduk={diedit.nama}
          awal={diedit.catatan}
          onTutup={() => setDiedit(null)}
          onSimpan={(teks) => {
            void ubahCatatan(diedit.uid, teks);
            setDiedit(null);
          }}
        />
      ) : null}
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
  daftar: { gap: spacing.md },
  itemKartu: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
  },
  atas: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  gambar: {
    width: 88,
    height: 96,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  info: { flex: 1, gap: 3 },
  nama: { fontSize: 13, lineHeight: 18, fontWeight: "600", color: colors.text },
  detail: { fontSize: 12, color: colors.muted },
  catatan: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  catatanTeks: { flex: 1, fontSize: 12, lineHeight: 16, color: colors.text },
  catatanKosong: { color: colors.muted, fontStyle: "italic" },
  edit: { fontSize: 12, fontWeight: "700", color: colors.primary },
  harga: { fontSize: 14, fontWeight: "700", color: colors.dark, marginTop: 2 },
});
