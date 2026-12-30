import AlamatPengantaran from "@/components/keranjang/alamatpengantaran";
import OpsiPengiriman from "@/components/keranjang/pengiriman";
import Button from "@/components/ui/button";
import HeaderHijau from "@/components/ui/headerhijau";
import { useAlamat } from "@/context/alamat";
import { useNgebelanjain } from "@/context/ngebelanjain";
import { IdPengiriman } from "@/data/keranjang";
import { TEKS } from "@/data/teks";
import { TEKS_NGEBELANJAIN } from "@/data/teksngebelanjain";
import { colors, radius, spacing } from "@/theme";
import { formatAlamatLengkap } from "@/utils/alamat";
import {
  buatPesananNgebelanjain,
  cariPesananAktif,
  pecahDaftar,
} from "@/utils/ngebelanjain";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { popup } from "@/components/ui/popup";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import InfoAmbilToko from "@/components/checkout/infoambiltoko";
import { useKatalog } from "@/context/katalog";

const T = TEKS_NGEBELANJAIN;
const TD = T.daftar;

export default function DaftarNgebelanjain() {
  const router = useRouter();
  const { isiUlang } = useLocalSearchParams<{ isiUlang?: string }>();
  const { terpilih } = useAlamat();
  const { pasar } = useKatalog();
  const { pesanan, memuat, tambah } = useNgebelanjain();
  const pesananAktif = cariPesananAktif(pesanan);

  const [daftar, setDaftar] = useState(() =>
    typeof isiUlang === "string" ? isiUlang : "",
  );
  const [pengiriman, setPengiriman] = useState<IdPengiriman>("antar");
  const [mengirim, setMengirim] = useState(false);
  const antar = pengiriman === "antar";

  // Pesanan baru masuk ke tab "Sedang Diproses" (menunggu diterima admin)
  const kirim = async () => {
    if (mengirim) return;
    if (memuat || cariPesananAktif(pesanan)) {
      popup.alert(T.terkunci.judul, T.terkunci.pesan);
      return;
    }
    if (pecahDaftar(daftar).length === 0) {
      popup.alert(TD.kosong.judul, TD.kosong.pesan);
      return;
    }
    const A = TEKS.keranjang.alamatBelumDipilih;
    if (antar && !terpilih) {
      popup.alert(A.judul, A.pesan, [
        { text: A.pilih, onPress: () => router.push("/alamat") },
        { text: TEKS.batal, style: "cancel" },
      ]);
      return;
    }

    setMengirim(true);
    try {
      await tambah(
        buatPesananNgebelanjain({
          daftar,
          pengiriman,
          alamat: terpilih ? formatAlamatLengkap(terpilih) : undefined,
          sebelumnya: pesanan,
        }),
      );
      router.dismissTo({
        pathname: "/ngebelanjain",
        params: { tab: "diproses", ts: String(Date.now()) },
      });
    } catch {
      setMengirim(false);
      popup.alert(T.gagal.judul, T.gagal.pesan);
    }
  };

  if (memuat || pesananAktif) {
    return (
      <View style={styles.screen}>
        <HeaderHijau judul={T.judul} />
        <View style={styles.terkunci}>
          <Text style={styles.terkunciJudul}>
            {memuat ? "Memuat pesanan..." : T.terkunci.judul}
          </Text>
          {!memuat ? (
            <Text style={styles.terkunciPesan}>{T.terkunci.pesan}</Text>
          ) : null}
          <Button
            label={T.terkunci.kembali}
            size="lg"
            onPress={() => router.dismissTo({ pathname: "/ngebelanjain" })}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={T.judul} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.judulBaris}>
            <Text style={styles.judul}>{TD.judul}</Text>
            <Pressable
              onPress={() => setDaftar("")}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text style={styles.hapus}>{TD.hapus}</Text>
            </Pressable>
          </View>

          <View style={styles.kartu}>
            <Text style={styles.label}>{TD.label}</Text>
            <TextInput
              value={daftar}
              onChangeText={setDaftar}
              placeholder={TD.placeholder}
              placeholderTextColor={colors.placeholder}
              multiline
              textAlignVertical="top"
              style={styles.input}
            />
          </View>

          <OpsiPengiriman dipilih={pengiriman} onChange={setPengiriman} />

          {antar ? (
            <AlamatPengantaran alamat={terpilih} />
          ) : (
            <InfoAmbilToko pasarNama={terpilih?.pasarNama ?? pasar?.nama} />
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.catatan}>{TD.catatan}</Text>
          <Button
            label={TD.kirim}
            size="lg"
            onPress={() => void kirim()}
            loading={mengirim}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  content: { padding: 14, gap: spacing.lg },
  judulBaris: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  judul: { fontSize: 17, fontWeight: "800", color: colors.textStrong },
  hapus: { fontSize: 12, fontWeight: "800", color: colors.danger },
  kartu: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  label: { fontSize: 12, fontWeight: "800", color: colors.textStrong },
  input: {
    minHeight: 150,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 13,
    lineHeight: 20,
    color: colors.text,
  },
  footer: {
    paddingHorizontal: 14,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
    marginBottom: 32,
  },
  terkunci: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.md,
  },
  terkunciJudul: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.textStrong,
    textAlign: "center",
  },
  terkunciPesan: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSoft,
    textAlign: "center",
  },
  catatan: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.brown,
    textAlign: "center",
  },
});
