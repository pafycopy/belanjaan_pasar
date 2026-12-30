import ProdukCheckout from "@/components/checkout/produkcheckout";
import AlamatPengantaran from "@/components/keranjang/alamatpengantaran";
import KapasitasBerat from "@/components/keranjang/kapasitasberat";
import MetodePembayaranList from "@/components/keranjang/metodepembayaran";
import OpsiPengiriman from "@/components/keranjang/pengiriman";
import PeringatanJangkauan from "@/components/keranjang/peringatanjangkauan";
import RincianPembayaran from "@/components/keranjang/rincianpembayaran";
import RingkasanPembayaran from "@/components/keranjang/ringkasanpembayaran";
import FooterBar from "@/components/ui/footerbar";
import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import { useAlamat } from "@/context/alamat";
import { useKatalog } from "@/context/katalog";
import { useKeranjang } from "@/context/keranjang";
import {
  IdMetode,
  METODE_BAWAAN,
  METODE_PEMBAYARAN,
  PENGIRIMAN_BAWAAN,
} from "@/data/keranjang";
import { TEKS } from "@/data/teks";
import { pembayaranRepository } from "@/services/pembayaranrepository";
import { transaksiRepository } from "@/services/transaksirepository";
import { colors, spacing } from "@/theme";
import { formatAlamatLengkap } from "@/utils/alamat";
import { dalamJangkauan } from "@/utils/jarak";
import {
  barisDenganProduk,
  hitungBeratGram,
  hitungSubtotal,
  hitungTagihan,
} from "@/utils/keranjang";
import { useOngkir } from "@/services/ongkirservice";
import { ApiError } from "@/services/api";
import { cekBeratDiServer, useKapasitasKg } from "@/services/kapasitasservice";
import { buatTagihanTransfer } from "@/utils/pembayaran";
import { cariProduk, formatHarga } from "@/utils/produk";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { popup } from "@/components/ui/popup";
import { useVoucherOtomatis } from "@/services/voucherotomatis";
import InfoAmbilToko from "@/components/checkout/infoambiltoko";
import KartuKurir from "@/components/checkout/kartukurir";
import KartuVoucherDipakai from "@/components/checkout/kartuvoucherdipakai";

const T = TEKS.keranjang;

type Params = { uids?: string };

// Halaman Pembayaran: pilih metode bayar untuk produk yang dipilih di keranjang
export default function Checkout() {
  const router = useRouter();
  const kapasitasKg = useKapasitasKg();
  const { uids } = useLocalSearchParams<Params>();
  const { item, memuat } = useKeranjang();
  const { terpilih } = useAlamat();
  const { versi, pasar } = useKatalog();
  const [pengiriman, setPengiriman] = useState<"antar" | "ambil">(
    PENGIRIMAN_BAWAAN,
  );
  const [metode, setMetode] = useState<IdMetode>(METODE_BAWAAN);
  const [membuatTagihan, setMembuatTagihan] = useState(false);

  const antar = pengiriman === "antar";
  const jarakAlamat = terpilih?.jarakKm ?? null;
  const diLuarJangkauan = jarakAlamat !== null && !dalamJangkauan(jarakAlamat);

  // Hanya produk yang dipilih di keranjang (daftar uid dikirim lewat parameter halaman)
  const daftarUid = useMemo(() => (uids ? uids.split(",") : []), [uids]);
  const baris = useMemo(
    () =>
      barisDenganProduk(item, cariProduk).filter(({ item: i }) =>
        daftarUid.includes(i.uid),
      ),
    [item, daftarUid, versi],
  );

  const beratGram = hitungBeratGram(baris);
  const ongkirServer = useOngkir(terpilih, baris);
  const tarif = antar ? ongkirServer.tarif : null;
  const ongkirBelumSiap = antar && !!terpilih && !tarif;
  const dasar = hitungTagihan(hitungSubtotal(baris), tarif);
  const { voucher, memuat: memuatVoucher } = useVoucherOtomatis(
    baris,
    dasar.ongkir,
  );
  const dipakai = [voucher.belanja, voucher.ongkir].filter(
    (v) => v !== undefined,
  );
  const potongan = dipakai.reduce((jumlah, v) => jumlah + v.potongan, 0);
  const tagihan = { ...dasar, total: dasar.total - potongan };
  const hargaAsli = potongan > 0 ? dasar.total : undefined;

  const bayar = async () => {
    if (
      membuatTagihan ||
      memuatVoucher ||
      ongkirBelumSiap ||
      baris.length === 0
    )
      return;
    if (diLuarJangkauan) {
      popup.alert(
        "Lokasi Anda berada di luar jangkauan kami",
        "Checkout tidak tersedia untuk alamat ini. Ganti ke alamat yang lebih dekat dengan pasar.",
      );
      return;
    }
    if (antar && !terpilih) {
      popup.alert(
        "Alamat belum dipilih",
        "Pilih alamat pengantaran terlebih dahulu.",
        [
          {
            text: "Pilih alamat",
            onPress: () =>
              router.push({
                pathname: "/alamat",
                params: { fromCheckout: "1" },
              }),
          },
          { text: TEKS.batal, style: "cancel" },
        ],
      );
      return;
    }

    setMembuatTagihan(true);
    try {
      await cekBeratDiServer(baris);
    } catch (error) {
      popup.alert(
        "Checkout gagal",
        error instanceof ApiError
          ? error.message
          : "Terjadi kesalahan, coba lagi.",
      );
      return;
    } finally {
      setMembuatTagihan(false);
    }

    // Sementara hanya transfer BCA (manual) yang punya halaman petunjuk. QRIS dan COD menyusul.
    if (metode !== "bca") {
      const namaMetode =
        METODE_PEMBAYARAN.find((m) => m.id === metode)?.nama ?? "";
      popup.alert(
        T.pembayaranBelumAda.judul,
        T.pembayaranBelumAda.pesan(namaMetode, formatHarga(tagihan.total)),
      );
      return;
    }

    setMembuatTagihan(true);
    try {
      const tagihanBaru = buatTagihanTransfer({
        baris,
        tagihan,
        tarif,
        voucher: dipakai,
        pengiriman,
        metode,
        alamat: terpilih ? formatAlamatLengkap(terpilih) : undefined,
      });
      await pembayaranRepository.simpan(tagihanBaru);
      await transaksiRepository.catatMenunggu(tagihanBaru);
      router.push("/pembayaran");
    } catch {
      popup.alert(
        TEKS.pembayaran.gagalBuat.judul,
        TEKS.pembayaran.gagalBuat.pesan,
      );
    } finally {
      setMembuatTagihan(false);
    }
  };

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={T.pembayaran.judul} />

      {memuat ? (
        <ScreenState loading />
      ) : baris.length === 0 ? (
        <ScreenState message={T.checkoutKosong} />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {diLuarJangkauan && jarakAlamat !== null ? (
              <View
                style={[styles.section, styles.sectionBerat, styles.padBanner]}
              >
                <PeringatanJangkauan
                  jarakKm={jarakAlamat}
                  pasarNama={terpilih?.pasarNama}
                  onUbah={() => router.push("/pilih-alamat")}
                />
              </View>
            ) : null}

            <View style={[styles.section, styles.sectionBerat]}>
              <KapasitasBerat beratGram={beratGram} kapasitasKg={kapasitasKg} />
            </View>

            <View style={styles.section}>
              <OpsiPengiriman dipilih={pengiriman} onChange={setPengiriman} />
            </View>

            <View style={styles.section}>
              {antar ? (
                <AlamatPengantaran alamat={terpilih} fromCheckout />
              ) : (
                <InfoAmbilToko pasarNama={terpilih?.pasarNama ?? pasar?.nama} />
              )}
            </View>

            <View style={styles.section}>
              <ProdukCheckout baris={baris} />
            </View>

            <View style={styles.section}>
              <KartuKurir
                antar={antar}
                tarif={tarif}
                potongan={voucher.ongkir?.potongan}
                pesan={
                  ongkirServer.galat ??
                  (ongkirServer.memuat ? "Menghitung ongkir..." : undefined)
                }
              />
            </View>

            <View style={styles.section}>
              <KartuVoucherDipakai
                voucher={voucher}
                memuat={memuatVoucher}
                onGanti={() =>
                  router.push({
                    pathname: "/pilih-voucher",
                    params: { uids, ongkir: String(dasar.ongkir) },
                  })
                }
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{T.metode}</Text>
              <MetodePembayaranList dipilih={metode} onPilih={setMetode} />
            </View>

            <View style={styles.section}>
              <RincianPembayaran
                subtotal={tagihan.subtotal}
                ongkir={tarif ? tagihan.ongkir : null}
                hargaAsli={hargaAsli}
                voucher={dipakai}
                labelOngkir={tarif?.label}
                biayaBerat={tarif?.biayaBerat}
                total={tagihan.total}
              />
            </View>
          </ScrollView>

          <FooterBar bordered={false} background={colors.white}>
            <RingkasanPembayaran
              total={tagihan.total}
              label={T.ringkasan.bayar}
              onPress={() => void bayar()}
              hargaAsli={hargaAsli}
              disabled={
                membuatTagihan ||
                memuatVoucher ||
                ongkirBelumSiap ||
                diLuarJangkauan
              }
            />
          </FooterBar>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingBottom: spacing.lg },
  section: { paddingHorizontal: spacing.lg, marginTop: spacing.md },
  sectionBerat: { paddingHorizontal: 0, marginTop: spacing.md },
  padBanner: { paddingHorizontal: spacing.lg },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
});
