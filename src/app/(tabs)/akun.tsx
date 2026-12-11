import { BarisMenu, GrupMenu } from "@/components/akun/barismenu";
import KartuProfil from "@/components/akun/kartuprofil";
import HeaderAddress from "@/components/beranda/headeraddress";
import { useAlamat } from "@/context/alamat";
import { useKeranjang } from "@/context/keranjang";
import { usePoin } from "@/context/poin";
import { useProfil } from "@/context/profil";
import { useSesi } from "@/context/sesi";
import { useVoucher } from "@/context/voucher";
import { GRUP_MENU_AKUN, MenuAkun } from "@/data/akun";
import { JUMLAH_NOTIFIKASI_BARU } from "@/data/notifikasi";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { hitungVoucherAktif } from "@/utils/akun";
import { formatRibuan } from "@/utils/angka";
import { keWelcome } from "@/utils/navigasi";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { popup } from "@/components/ui/popup";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

const T = TEKS.akun;

export default function AkunScreen() {
  const router = useRouter();
  const { jumlahBaris } = useKeranjang();
  const { terpilih, memuat } = useAlamat();
  const { total: totalPoin } = usePoin();
  const { milik } = useVoucher();
  const { profil, memuat: profilMemuat } = useProfil();
  const { setMasuk } = useSesi();

  const alamatHeader = memuat
    ? TEKS.header.memuat
    : terpilih
      ? terpilih.alamatLengkap ?? terpilih.jalan
      : TEKS.header.kosong;
  const versi = Constants.expoConfig?.version ?? "-";

  const segera = (nama: string) =>
    popup.alert(T.segera.judul, T.segera.pesan(nama));

  const keluar = () =>
    popup.alert(
      "Keluar dari akun?",
      "Kamu perlu masuk lagi untuk melanjutkan belanja.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: async () => {
            await setMasuk(false);
            keWelcome(router);
          },
        },
      ],
    );

  const bukaMenu = (m: MenuAkun) =>
    m.href ? router.push(m.href) : segera(m.label);

  return (
    <View style={styles.screen}>
      <HeaderAddress
        address={alamatHeader}
        cartCount={jumlahBaris}
        hasNotification={JUMLAH_NOTIFIKASI_BARU > 0}
        onPressAddress={() => router.push("/alamat")}
        onPressCart={() => router.push("/keranjang")}
        onPressNotification={() => router.push("/notifikasi")}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.profil}>
          <KartuProfil
            nama={
              profilMemuat ? "Memuat profil..." : profil.nama || T.profilKosong
            }
            telepon={profil.telepon || T.teleponKosong}
            fotoUri={profil.fotoUri}
            terverifikasi={profil.terverifikasi}
            poin={T.poinNilai(formatRibuan(totalPoin))}
            voucher={T.voucherNilai(hitungVoucherAktif(milik))}
            onEdit={() => router.push("/edit-profil")}
            onFoto={() => router.push("/edit-profil")}
            onPoin={() => router.push("/poin")}
            onVoucher={() => router.push("/voucher")}
          />
        </View>

        <View style={styles.isi}>
          {GRUP_MENU_AKUN.map((g) => (
            <GrupMenu key={g.judul} judul={g.judul}>
              {g.menu.map((m) => (
                <BarisMenu
                  key={m.id}
                  ikon={m.ikon}
                  label={m.label}
                  onPress={() => bukaMenu(m)}
                />
              ))}
              {/* versi aplikasi: baris informasi di akhir kelompok "Lainnya" */}
              {g.judul === "Lainnya" ? (
                <BarisMenu
                  ikon="phone-portrait-outline"
                  label="Versi Aplikasi"
                  keterangan={T.versi(versi)}
                />
              ) : null}
            </GrupMenu>
          ))}

          <Pressable
            onPress={keluar}
            style={styles.keluar}
            accessibilityRole="button"
          >
            <Ionicons name="log-out-outline" size={18} color={colors.danger} />
            <Text style={styles.keluarTeks}>{T.keluar}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingBottom: spacing.xl },
  profil: { paddingHorizontal: 14, paddingTop: spacing.lg },
  isi: { paddingHorizontal: 14, paddingTop: spacing.xl, gap: spacing.lg },
  keluar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.lg,
    minHeight: 48,
  },
  keluarTeks: { fontSize: 14, fontWeight: "800", color: colors.danger },
});
