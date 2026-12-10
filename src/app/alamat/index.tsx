import AlamatItem from "@/components/alamat/alamatitem";
import Button from "@/components/ui/button";
import FooterBar from "@/components/ui/footerbar";
import SearchField from "@/components/ui/searchfield";
import { useAlamat } from "@/context/alamat";
import { TEKS } from "@/data/teks";
import { koordinatDariTeks } from "@/services/lokasi";
import { colors, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { popup } from "@/components/ui/popup";
import { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

export default function PilihLokasi() {
  const router = useRouter();
  const { fromCheckout } = useLocalSearchParams<{ fromCheckout?: string }>();
  const { daftar, terpilihId, memuat, pilih } = useAlamat();
  const [cari, setCari] = useState("");
  const [mencari, setMencari] = useState(false);

  const keTambah = () => router.push("/alamat/pinpoint");
  // Buka peta di posisi pengguna (izin GPS diminta di layar peta)
  const keGps = () =>
    router.push({ pathname: "/alamat/pinpoint", params: { gps: "1" } });
  // Ketuk kartu: langsung ke formulir ubah (titik lokasi diubah lewat kotak peta di dalamnya)
  const keUbah = (a: { id: string; latitude: number; longitude: number }) =>
    router.push({
      pathname: "/alamat/detail",
      params: { id: a.id, lat: String(a.latitude), lng: String(a.longitude) },
    });

  const cariLokasi = async () => {
    const q = cari.trim();
    if (!q) return;
    setMencari(true);
    const c = await koordinatDariTeks(q);
    setMencari(false);
    if (!c) {
      popup.alert(
        TEKS.peringatan.lokasiTidakDitemukan.judul,
        TEKS.peringatan.lokasiTidakDitemukan.pesan,
      );
      return;
    }
    router.push({
      pathname: "/alamat/pinpoint",
      params: { lat: String(c.latitude), lng: String(c.longitude) },
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <SearchField
          value={cari}
          onChangeText={setCari}
          onSubmit={cariLokasi}
          placeholder={TEKS.daftar.cariPlaceholder}
          loading={mencari}
        />

        <View style={styles.row}>
          <Button
            label={TEKS.daftar.pilihTitik}
            variant="light"
            size="sm"
            onPress={keTambah}
            style={styles.flex}
          />
          <Button
            label={TEKS.daftar.lokasiSaya}
            icon="navigate"
            size="sm"
            onPress={keGps}
            style={styles.flex}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Ionicons name="bookmark-outline" size={16} color={colors.text} />
              <Text style={styles.cardTitle}>
                {TEKS.daftar.judulTersimpan(daftar.length)}
              </Text>
            </View>
          </View>

          {memuat ? <ActivityIndicator color={colors.primary} /> : null}
          {!memuat && daftar.length === 0 ? (
            <Text style={styles.empty}>{TEKS.daftar.kosong}</Text>
          ) : null}

          {daftar.map((a) => (
            <AlamatItem
              key={a.id}
              alamat={a}
              terpilih={a.id === terpilihId}
              onPress={() => keUbah(a)}
              onGunakan={() => {
                pilih(a.id);
                if (fromCheckout === "1") router.back();
              }}
            />
          ))}
        </View>
      </ScrollView>

      <FooterBar bordered={false} background={colors.surface}>
        <Button label={TEKS.daftar.tambahBaru} icon="add" onPress={keTambah} />
      </FooterBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
  card: {
    backgroundColor: colors.accentSoft,
    borderRadius: 14,
    padding: spacing.md,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  cardTitle: { fontSize: 12, fontWeight: "700", color: colors.text },
  empty: {
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
    paddingVertical: spacing.sm,
  },
});
