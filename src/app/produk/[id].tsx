import BarKeranjang from "@/components/produk/barkeranjang";
import CatatanPelanggan from "@/components/produk/catatanpelanggan";
import DeskripsiProduk from "@/components/produk/deskripsiproduk";
import HeroDetail from "@/components/produk/herodetail";
import InfoProduk from "@/components/produk/infoproduk";
import JumlahCustomSheet from "@/components/produk/jumlahcustomsheet";
import PilihJumlah from "@/components/produk/pilihjumlah";
import TombolBagikan from "@/components/produk/tombolbagikan";
import BagianUlasan from "@/components/produk/ulasan/bagianulasan";
import Muncul from "@/components/muncul";
import FooterBar from "@/components/ui/footerbar";
import HeaderHijau from "@/components/ui/headerhijau";
import { popup } from "@/components/ui/popup";
import ScreenState from "@/components/ui/screenstate";
import { useFavorit } from "@/context/favorit";
import { useKatalog } from "@/context/katalog";
import { useKeranjang } from "@/context/keranjang";
import { PILIHAN_JUMLAH_BAWAAN, SATUAN_BAWAAN } from "@/data/produk";
import { TEKS } from "@/data/teks";
import { ApiError } from "@/services/api";
import { colors, spacing } from "@/theme";
import { Produk } from "@/types/produk";
import { cariProduk, hitungSubtotal } from "@/utils/produk";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import TarikSegarkan from "@/components/ui/tariksegarkan";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

const T = TEKS.produk;

export default function DetailProduk() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { muatDetail } = useKatalog(); // juga membuat layar ini ikut diperbarui saat penyimpan produk berubah
  const produk = cariProduk(id);
  const [status, setStatus] = useState<
    "memuat" | "siap" | "tidakAda" | "galat"
  >(produk ? "siap" : "memuat");

  // Ambil detail terbaru (deskripsi, harga, stok, waktu akhir promo). Produk yang belum ada di cache (mis. dari tautan) juga dimuat di sini.
  useEffect(() => {
    if (!id) return;
    let aktif = true;
    muatDetail(id)
      .then(() => aktif && setStatus("siap"))
      .catch((error: unknown) => {
        if (!aktif) return;
        setStatus(
          error instanceof ApiError && error.status === 404
            ? "tidakAda"
            : "galat",
        );
      });
    return () => {
      aktif = false;
    };
  }, [id, muatDetail]);

  const tampilkan = produk && status !== "tidakAda" ? produk : undefined;

  return (
    <View style={styles.screen}>
      <HeaderHijau
        kanan={tampilkan ? <TombolBagikan produk={tampilkan} /> : undefined}
      />
      {tampilkan ? (
        <IsiDetail produk={tampilkan} />
      ) : status === "memuat" ? (
        <ScreenState loading />
      ) : (
        <ScreenState
          message={
            status === "galat"
              ? "Produk belum bisa dimuat. Periksa koneksi internet Anda."
              : T.tidakDitemukan
          }
        />
      )}
    </View>
  );
}

function IsiDetail({ produk }: { produk: Produk }) {
  const router = useRouter();
  const { tambah } = useKeranjang();
  const { isFavorit, toggle } = useFavorit();

  const satuan = produk.satuan ?? SATUAN_BAWAAN;
  const maks = produk.stok ?? 99;

  const [jumlah, setJumlah] = useState(1);
  const [catatan, setCatatan] = useState("");
  const [sheetCustom, setSheetCustom] = useState(false);
  const [menambah, setMenambah] = useState(false);
  const { muatDetail } = useKatalog();

  const tambahKeKeranjang = async () => {
    if (menambah) return;
    setMenambah(true);
    try {
      const berhasil = await tambah({
        produkId: produk.id,
        jumlah,
        hargaSatuan: produk.harga,
        catatan: catatan.trim() || undefined,
      });
      if (!berhasil) return;
      popup.alert(
        T.keranjang.berhasil.judul,
        T.keranjang.berhasil.pesan(produk.nama, jumlah),
        [
          { text: T.keranjang.berhasil.lanjut, style: "cancel" },
          {
            text: T.keranjang.berhasil.lihat,
            onPress: () => router.push("/keranjang"),
          },
        ],
      );
    } catch {
      popup.alert(T.keranjang.gagal.judul, T.keranjang.gagal.pesan);
    } finally {
      setMenambah(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        refreshControl={<TarikSegarkan muat={() => muatDetail(produk.id)} />}
        contentContainerStyle={styles.isi}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <HeroDetail produk={produk} />
        <InfoProduk
          produk={produk}
          favorit={isFavorit(produk.id)}
          onToggleFavorit={() => void toggle(produk.id)}
        />

        <View style={styles.badan}>
          <Muncul jarak={16} durasi={450} delay={80}>
            <PilihJumlah
              satuan={satuan}
              pilihan={produk.pilihanJumlah ?? PILIHAN_JUMLAH_BAWAAN}
              jumlah={jumlah}
              maks={maks}
              onUbah={setJumlah}
              onCustom={() => setSheetCustom(true)}
            />
          </Muncul>

          {produk.deskripsi ? (
            <Muncul jarak={16} durasi={450} delay={140}>
              <DeskripsiProduk teks={produk.deskripsi} />
            </Muncul>
          ) : null}

          <CatatanPelanggan value={catatan} onChangeText={setCatatan} />

          <BagianUlasan produkId={produk.id} />
        </View>
      </ScrollView>

      <FooterBar bordered={false} background={colors.surface}>
        <BarKeranjang
          subtotal={hitungSubtotal(produk.harga, jumlah)}
          jumlah={jumlah}
          loading={menambah}
          onTambah={tambahKeKeranjang}
        />
      </FooterBar>

      {sheetCustom ? (
        <JumlahCustomSheet
          awal={jumlah}
          maks={maks}
          satuan={satuan}
          onTerapkan={(n) => {
            setJumlah(n);
            setSheetCustom(false);
          }}
          onTutup={() => setSheetCustom(false)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  isi: { paddingBottom: spacing.xl },
  badan: { padding: spacing.lg, gap: spacing.lg },
});
