import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import GambarProduk from "@/components/produk/gambarproduk";
import { JENDELA_ANTAR } from "@/data/pembayaran";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { BarisTagihan, TagihanTransfer } from "@/types/pembayaran";
import { cariProduk, formatHarga } from "@/utils/produk";
import { formatJumlah } from "@/utils/angka";

type Props = {
  tagihan: Pick<
    TagihanTransfer,
    | "invoice"
    | "baris"
    | "ongkir"
    | "labelOngkir"
    | "pengiriman"
    | "alamat"
    | "voucher"
  >;
  tampilkanBuktiPengantaran?: boolean;
};

const T = TEKS.pembayaran.ringkasan;

export function BarisProduk({ baris }: { baris: BarisTagihan }) {
  const produk = cariProduk(baris.produkId);
  return (
    <View style={styles.baris}>
      <GambarProduk
        gambar={produk?.gambar}
        style={styles.gambar}
        fit="contain"
      />
      <View style={styles.info}>
        <Text style={styles.nama} numberOfLines={2}>
          {baris.nama}
        </Text>
        <Text style={styles.keterangan}>
          {baris.catatan?.trim()
            ? `Catatan: ${baris.catatan.trim()}`
            : TEKS.keranjang.produkSegar}
        </Text>
        {baris.jumlah !== 1 ? (
          <Text style={styles.jumlah}>
            {T.jumlah(baris.jumlah, formatHarga(baris.hargaSatuan))}
          </Text>
        ) : null}
      </View>
      <Text style={styles.harga}>
        {formatHarga(baris.hargaSatuan * baris.jumlah)}
      </Text>
    </View>
  );
}

// Kartu "Ringkasan Pesanan": daftar produk, ongkos kurir, dan info pengantaran / ambil di toko
export default function RingkasanPesanan({
  tagihan,
  tampilkanBuktiPengantaran = false,
}: Props) {
  const antar = tagihan.pengiriman === "antar";

  return (
    <View style={styles.kartu}>
      <View style={styles.judulBaris}>
        <Text style={styles.judul}>{T.judul}</Text>
        <Text style={styles.invoice}>{T.invoice(tagihan.invoice)}</Text>
      </View>

      <View style={styles.daftar}>
        {tagihan.baris.map((b, i) => (
          <BarisProduk key={`${b.produkId}-${i}`} baris={b} />
        ))}

        {tagihan.ongkir !== null ? (
          <View style={styles.baris}>
            <View style={[styles.gambar, styles.ikonKurir]}>
              <Ionicons name="bicycle" size={28} color={colors.dark} />
            </View>
            <View style={styles.info}>
              <Text style={styles.nama}>{T.ongkir}</Text>
              {tagihan.labelOngkir ? (
                <Text style={styles.keterangan}>{tagihan.labelOngkir}</Text>
              ) : null}
            </View>
            <Text style={styles.harga}>{formatHarga(tagihan.ongkir)}</Text>
          </View>
        ) : null}

        {tagihan.voucher?.map((v) => (
          <View key={v.nama} style={styles.baris}>
            <View style={styles.info}>
              <Text style={styles.nama}>{v.nama}</Text>
            </View>
            <Text style={styles.harga}>-{formatHarga(v.potongan)}</Text>
          </View>
        ))}

        <View style={styles.antar}>
          <Ionicons
            name={antar ? "bicycle" : "storefront-outline"}
            size={20}
            color={colors.dark}
            style={styles.antarIkon}
          />
          <View style={styles.info}>
            <Text style={styles.antarJudul}>
              {antar ? T.antar(JENDELA_ANTAR) : T.ambil}
            </Text>
            <Text style={styles.antarAlamat}>
              {antar ? (tagihan.alamat ?? "") : T.ambilPesan}
            </Text>
          </View>
        </View>

        {antar && tampilkanBuktiPengantaran ? (
          <View style={styles.bukti}>
            <View style={styles.buktiFoto}>
              <Ionicons name="image-outline" size={25} color={colors.dark} />
              <Text style={styles.buktiFotoLabel}>Foto</Text>
            </View>
            <View style={styles.buktiInfo}>
              <Text style={styles.buktiJudul}>Pengantaran selesai</Text>
              <Text style={styles.buktiPenerima}>Diterima Oleh Ardy</Text>
              <Text style={styles.buktiCatatan}>
                Foto bukti belum tersedia.
              </Text>
            </View>
            <View style={styles.buktiStatus}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.primaryDeep}
              />
              <Text style={styles.buktiStatusTeks}>Terkirim</Text>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  judulBaris: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  judul: { fontSize: 15, fontWeight: "800", color: colors.text },
  invoice: { fontSize: 12, color: colors.muted },
  daftar: { gap: spacing.sm },
  baris: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  gambar: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  ikonKurir: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  info: { flex: 1, gap: 2 },
  nama: { fontSize: 13, lineHeight: 18, fontWeight: "700", color: colors.text },
  keterangan: { fontSize: 12, fontWeight: "700", color: colors.dark },
  jumlah: { fontSize: 11, color: colors.muted },
  harga: { fontSize: 13, fontWeight: "800", color: colors.text },
  antar: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.accentSoftStrong,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  antarIkon: { marginTop: 1 },
  antarJudul: { fontSize: 13, fontWeight: "700", color: colors.text },
  antarAlamat: { fontSize: 12, lineHeight: 18, color: colors.textSoft },
  bukti: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  buktiFoto: {
    width: 58,
    height: 58,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoftStrong,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  buktiFotoLabel: { fontSize: 9, fontWeight: "700", color: colors.textSoft },
  buktiInfo: { flex: 1, gap: 2 },
  buktiJudul: { fontSize: 13, fontWeight: "800", color: colors.text },
  buktiPenerima: { fontSize: 12, fontWeight: "700", color: colors.dark },
  buktiCatatan: { fontSize: 11, color: colors.textSoft },
  buktiStatus: { alignItems: "center", gap: 2 },
  buktiStatusTeks: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primaryDeep,
  },
});
