import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import KuponPilih from "@/components/checkout/kuponpilih";
import Button from "@/components/ui/button";
import FooterBar from "@/components/ui/footerbar";
import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import { useKeranjang } from "@/context/keranjang";
import { useVoucher } from "@/context/voucher";
import { useSekarang } from "@/hooks/usesekarang";
import { JenisPotongan, pilihVoucher, useVoucherOtomatis } from "@/services/voucherotomatis";
import { colors, spacing } from "@/theme";
import { barisDenganProduk } from "@/utils/keranjang";
import { cariProduk } from "@/utils/produk";

const BAGIAN: { jenis: JenisPotongan; judul: string }[] = [
  { jenis: "belanja", judul: "Voucher Belanja" },
  { jenis: "ongkir", judul: "Voucher Ongkir" },
];

export default function PilihVoucher() {
  const router = useRouter();
  const { uids, ongkir } = useLocalSearchParams<{ uids?: string; ongkir?: string }>();
  const { item } = useKeranjang();
  const { milik, muatUlang } = useVoucher();
  const sekarang = useSekarang(30_000);

  // Judul, syarat, dan masa berlaku diambil dari "Voucher Saya"
  useEffect(() => {
    void muatUlang().catch(() => {});
  }, [muatUlang]);

  const daftarUid = uids?.split(",") ?? [];
  const baris = barisDenganProduk(item, cariProduk).filter(({ item: i }) => daftarUid.includes(i.uid));
  const { voucher, opsi, memuat } = useVoucherOtomatis(baris, Number(ongkir ?? 0));

  return (
    <View style={styles.screen}>
      <HeaderHijau judul="Pilih Voucher" />

      {memuat ? (
        <ScreenState loading />
      ) : opsi.length === 0 ? (
        <ScreenState message="Kamu belum punya voucher yang bisa dipakai." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {BAGIAN.map(({ jenis, judul }) => {
            const daftar = opsi.filter((o) => o.jenis === jenis);
            if (daftar.length === 0) return null;

            return (
              <View key={jenis} style={styles.bagian}>
                <Text style={styles.judul}>{judul}</Text>
                {daftar.map((o) => {
                  const dipilih = voucher[jenis]?.id === o.id;
                  return (
                    <KuponPilih
                      key={o.id}
                      opsi={o}
                      voucher={milik.find((m) => m.uid === o.id)?.voucher}
                      dipilih={dipilih}
                      sekarang={sekarang}
                      // Ketuk yang sudah terpilih = tidak pakai voucher
                      onPilih={() => pilihVoucher(jenis, dipilih ? null : o.id)}
                    />
                  );
                })}
              </View>
            );
          })}
        </ScrollView>
      )}

      <FooterBar bordered={false} background={colors.barBg}>
        <Button label="Selesai" onPress={() => router.back()} />
      </FooterBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.lg },
  bagian: { gap: spacing.md },
  judul: { fontSize: 14, fontWeight: "700", color: colors.text },
});