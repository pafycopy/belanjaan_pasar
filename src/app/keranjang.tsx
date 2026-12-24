import { Image } from "expo-image";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import HeaderHijau from "@/components/ui/headerhijau";
import FooterBar from "@/components/ui/footerbar";
import ItemKeranjangCard from "@/components/keranjang/itemkeranjang";
import KapasitasBerat from "@/components/keranjang/kapasitasberat";
import RingkasanPembayaran from "@/components/keranjang/ringkasanpembayaran";
import RekomendasiProduk from "@/components/keranjang/rekomendasiproduk";
import { useKeranjang } from "@/context/keranjang";
import { useKatalog } from "@/context/katalog";
import { useKapasitasKg } from "@/services/kapasitasservice";
import { TEKS } from "@/data/teks";
import { popup } from "@/components/ui/popup";
import {
  barisDenganProduk,
  formatBerat,
  hitungBeratGram,
  hitungSubtotal,
} from "@/utils/keranjang";
import EditCatatan from "@/components/keranjang/editcatatan";
import { cariProduk } from "@/utils/produk";
import { colors, spacing } from "@/theme";
import JumlahCustomSheet from "@/components/produk/jumlahcustomsheet";
import { SATUAN_BAWAAN } from "@/data/produk";
import { bulatJumlah } from "@/utils/angka";

const T = TEKS.keranjang;
const GAMBAR_KOSONG = require("../../assets/images/keranjang/empty-cart.svg");

export default function Keranjang() {
  const router = useRouter();
  const kapasitasKg = useKapasitasKg();
  const { item, memuat, ubahJumlah, ubahCatatan, hapus } = useKeranjang();
  const [diedit, setDiedit] = useState<{
    uid: string;
    nama: string;
    catatan: string;
  } | null>(null);
  const [dipilih, setDipilih] = useState<ReadonlySet<string>>(new Set());
  const { produk: daftarProduk, versi } = useKatalog();
  const [terscroll, setTerscroll] = useState(false);
  const [diketik, setDiketik] = useState<{
    uid: string;
    jumlah: number;
    maks: number;
    satuan: string;
    berat: number;
  } | null>(null);

  const baris = useMemo(
    () => barisDenganProduk(item, cariProduk),
    [item, versi],
  );
  const kosong = !memuat && baris.length === 0;

  // Hanya produk yang dipilih (radio) yang dihitung berat dan tagihannya
  const barisDipilih = useMemo(
    () => baris.filter(({ item: i }) => dipilih.has(i.uid)),
    [baris, dipilih],
  );
  const adaDipilih = barisDipilih.length > 0;
  const beratGram = hitungBeratGram(barisDipilih);

  const total = hitungSubtotal(barisDipilih);

  // true = masih muat. Kalau tidak, tampilkan peringatan.
  const cukupKapasitas = (totalGram: number) => {
    const maksGram = kapasitasKg * 1000;
    if (totalGram <= maksGram) return true;
    const K = T.kapasitas;
    popup.alert(K.popupJudul, K.popupPesan(formatBerat(maksGram)), undefined, {
      jenis: "peringatan",
    });
    return false;
  };

  const pilihItem = (uid: string) => {
    if (!dipilih.has(uid)) {
      const tambahan = hitungBeratGram(
        baris.filter(({ item: i }) => i.uid === uid),
      );
      if (!cukupKapasitas(beratGram + tambahan)) return;
    }
    setDipilih((sebelumnya) => {
      const baru = new Set(sebelumnya);
      if (baru.has(uid)) baru.delete(uid);
      else baru.add(uid);
      return baru;
    });
  };

  const ubahKe = (
    uid: string,
    lama: number,
    baru: number,
    beratSatuan: number,
  ) => {
    if (
      dipilih.has(uid) &&
      baru > lama &&
      !cukupKapasitas(beratGram + (baru - lama) * beratSatuan)
    )
      return;
    void ubahJumlah(uid, baru);
  };

  const checkout = () => {
    if (!adaDipilih || !cukupKapasitas(beratGram)) return;
    router.push({
      pathname: "/checkout",
      params: { uids: barisDipilih.map(({ item: i }) => i.uid).join(",") },
    });
  };

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={T.judul} />

      {kosong ? (
        <ScrollView
          style={styles.emptyScroll}
          contentContainerStyle={styles.emptyContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.emptyHero}>
            <Image
              source={GAMBAR_KOSONG}
              style={styles.emptyImage}
              contentFit="contain"
            />
            <Text style={styles.emptyTitle}>{T.kosong.judul}</Text>
          </View>

          <RekomendasiProduk
            produk={daftarProduk}
            onPress={(produk) =>
              router.push({
                pathname: "/produk/[id]",
                params: { id: produk.id },
              })
            }
          />
        </ScrollView>
      ) : (
        <>
          {/* Di luar ScrollView supaya tetap menempel di atas saat daftar belanjaan di-scroll */}
          <KapasitasBerat
            beratGram={beratGram}
            kapasitasKg={kapasitasKg}
            melayang={terscroll}
          />

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={(e) => setTerscroll(e.nativeEvent.contentOffset.y > 4)}
          >
            <View style={[styles.section, styles.sectionPertama]}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{T.pesananSaya}</Text>
                <Text style={styles.count}>{T.jumlahProduk(baris.length)}</Text>
              </View>

              <View style={styles.list}>
                {baris.map(({ item: i, produk }) => (
                  <ItemKeranjangCard
                    key={i.uid}
                    item={i}
                    produk={produk}
                    dipilih={dipilih.has(i.uid)}
                    onPilih={() => pilihItem(i.uid)}
                    onBuka={() =>
                      router.push({
                        pathname: "/produk/[id]",
                        params: { id: produk.id },
                      })
                    }
                    onKurang={() =>
                      void ubahJumlah(i.uid, bulatJumlah(i.jumlah - 1))
                    }
                    onTambah={() =>
                      ubahKe(
                        i.uid,
                        i.jumlah,
                        bulatJumlah(i.jumlah + 1),
                        produk.beratBersihGram ?? 0,
                      )
                    }
                    onKetik={() =>
                      setDiketik({
                        uid: i.uid,
                        jumlah: i.jumlah,
                        maks: Math.min(produk.stok ?? 999, 999),
                        satuan: produk.satuan ?? SATUAN_BAWAAN,
                        berat: produk.beratBersihGram ?? 0,
                      })
                    }
                    onHapus={() => void hapus(i.uid)}
                    onEditCatatan={() =>
                      setDiedit({
                        uid: i.uid,
                        nama: produk.nama,
                        catatan: i.catatan ?? "",
                      })
                    }
                  />
                ))}
              </View>
            </View>
          </ScrollView>

          <FooterBar bordered={false} background={colors.barBg}>
            <RingkasanPembayaran
              total={adaDipilih ? total : undefined}
              label={T.ringkasan.checkout(barisDipilih.length)}
              onPress={checkout}
              disabled={!adaDipilih}
            />
          </FooterBar>
        </>
      )}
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
      {diketik ? (
        <JumlahCustomSheet
          awal={diketik.jumlah}
          maks={diketik.maks}
          satuan={diketik.satuan}
          onTutup={() => setDiketik(null)}
          onTerapkan={(n) => {
            setDiketik(null);
            ubahKe(diketik.uid, diketik.jumlah, n, diketik.berat);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingBottom: spacing.md },
  section: { paddingHorizontal: spacing.md, marginTop: spacing.md },
  sectionPertama: { marginTop: spacing.xs },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
    paddingHorizontal: 2,
  },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
  count: { fontSize: 12, color: colors.muted },
  list: { gap: spacing.sm },
  emptyScroll: { flex: 1 },
  emptyContent: { paddingBottom: spacing.xl },
  emptyHero: {
    minHeight: 400,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: spacing.md,
  },
  emptyImage: { width: 145, height: 145 },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
});
