import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import GambarProduk from "@/components/produk/gambarproduk";
import Radio from "@/components/ui/radio";
import { SATUAN_BAWAAN } from "@/data/produk";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { ItemKeranjang } from "@/types/keranjang";
import { Produk } from "@/types/produk";
import { formatBerat, stokHabis } from "@/utils/keranjang";
import { formatHarga } from "@/utils/produk";
import { formatJumlah } from "@/utils/angka";
import PerSatuan from "@/components/produk/persatuan";

type Props = {
  item: ItemKeranjang;
  produk: Produk;
  dipilih: boolean;
  onPilih: () => void;
  onBuka: () => void;
  onKurang: () => void;
  onTambah: () => void;
  onHapus: () => void;
  onEditCatatan: () => void;
  onKetik: () => void;
};

export default function ItemKeranjangCard({
  item,
  produk,
  dipilih,
  onPilih,
  onBuka,
  onKurang,
  onTambah,
  onHapus,
  onEditCatatan,
  onKetik,
}: Props) {
  const catatan = item.catatan?.trim();
  const habis = stokHabis(produk);
  const jumlahSatuan = `${formatJumlah(item.jumlah)} ${produk.satuan ?? SATUAN_BAWAAN}`;
  const berat = (produk.beratBersihGram ?? 0) * item.jumlah;
  const teksBerat = berat > 0 ? formatBerat(berat) : "";
  // Hindari "2 kg · 2 kg" untuk produk yang satuannya sudah kg
  const keterangan =
    teksBerat && teksBerat !== jumlahSatuan
      ? `${jumlahSatuan} · ${teksBerat}`
      : jumlahSatuan;

  return (
    <Pressable
      style={styles.card}
      onPress={onBuka}
      accessibilityLabel={`Lihat ${produk.nama}`}
    >
      <View style={styles.atas}>
        <Pressable
          onPress={onPilih}
          disabled={habis}
          style={[styles.radio, habis && styles.pudar]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: dipilih && !habis, disabled: habis }}
          accessibilityLabel={TEKS.keranjang.pilihProduk(produk.nama)}
          hitSlop={12}
        >
          <Radio dipilih={dipilih && !habis} ukuran={20} />
        </Pressable>

        <GambarProduk
          gambar={produk.gambar}
          style={[styles.gambar, habis && styles.pudar]}
          fit="contain"
        />

        <View style={styles.info}>
          <Text style={styles.nama} numberOfLines={2}>
            {produk.nama}
          </Text>
          <Text style={styles.satuan}>{keterangan}</Text>
          {habis ? (
            <Text style={styles.habis}>Tidak tersedia</Text>
          ) : (
            <Text style={styles.harga}>
              {formatHarga(item.hargaSatuan)}
              <PerSatuan satuan={produk.satuan} />
            </Text>
          )}
        </View>

        <View style={styles.kontrol}>
          <Pressable
            onPress={onHapus}
            hitSlop={8}
            style={styles.hapus}
            accessibilityRole="button"
            accessibilityLabel={`Hapus ${produk.nama} dari keranjang`}
          >
            <Ionicons name="close" size={17} color={colors.textSoft} />
          </Pressable>

          <View style={[styles.stepper, habis && styles.sembunyi]}>
            <Pressable
              style={styles.stepButton}
              onPress={onKurang}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Kurangi jumlah"
            >
              <Ionicons name="remove" size={15} color={colors.textSoft} />
            </Pressable>
            <Pressable
              onPress={onKetik}
              hitSlop={6}
              accessibilityLabel="Ketik jumlah"
            >
              <Text style={styles.jumlah}>{formatJumlah(item.jumlah)}</Text>
            </Pressable>
            <Pressable
              style={styles.stepButton}
              onPress={onTambah}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Tambah jumlah"
            >
              <Ionicons name="add" size={15} color={colors.textSoft} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.catatan}>
        <Ionicons
          name="reader-outline"
          size={13}
          color={catatan ? colors.dark : colors.muted}
        />
        <Text style={[styles.catatanTeks, !catatan && styles.catatanKosong]}>
          {catatan || TEKS.keranjang.tanpaCatatan}
        </Text>
        <Pressable
          onPress={onEditCatatan}
          hitSlop={10}
          accessibilityRole="button"
        >
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  atas: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  radio: {
    width: 28,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
  },
  gambar: {
    width: 68,
    height: 68,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  info: { flex: 1, minWidth: 0, marginLeft: spacing.xs },
  nama: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: "600" },
  satuan: { color: colors.dark, fontSize: 12, lineHeight: 16, marginTop: 1 },
  harga: {
    color: colors.primary,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: "800",
    marginTop: 3,
  },
  kontrol: {
    alignSelf: "stretch",
    justifyContent: "space-between",
    alignItems: "flex-end",
    minWidth: 68,
  },
  hapus: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.accentSoftStrong,
    borderRadius: radius.md,
    minHeight: 32,
  },
  stepButton: {
    width: 29,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  jumlah: {
    minWidth: 20,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  catatan: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  catatanTeks: { flex: 1, fontSize: 12, lineHeight: 16, color: colors.text },
  catatanKosong: { color: colors.muted, fontStyle: "italic" },
  edit: { fontSize: 12, fontWeight: "700", color: colors.primary },
  pudar: { opacity: 0.4 },
  sembunyi: { display: "none" },
  habis: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 3,
  },
});
