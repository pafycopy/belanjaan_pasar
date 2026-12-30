import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "@/components/ui/button";
import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import { useAlamat } from "@/context/alamat";
import { useKatalog } from "@/context/katalog";
import { colors, radius, spacing } from "@/theme";
import { formatAlamatLengkap, judulAlamat, samarkanNoHp } from "@/utils/alamat";

// Khusus checkout: hanya alamat di pasar yang sama, tanpa tambah atau ubah alamat
export default function PilihAlamat() {
  const router = useRouter();
  const { daftar, terpilih, terpilihId, memuat, pilih } = useAlamat();
  const { pasar } = useKatalog();

  const pasarId = terpilih?.pasarId ?? pasar?.id;
  const sepasar = daftar.filter((a) => a.pasarId === pasarId);

  return (
    <View style={styles.screen}>
      <HeaderHijau judul="Pilih Alamat" />

      {memuat ? (
        <ScreenState loading />
      ) : sepasar.length === 0 ? (
        <ScreenState message="Belum ada alamat di pasar ini." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.info}>
            Menampilkan alamat yang dilayani{" "}
            {terpilih?.pasarNama ?? pasar?.nama ?? "pasar ini"}.
          </Text>

          {sepasar.map((a) => {
            const aktif = a.id === terpilihId;
            const { judul } = judulAlamat(a);
            return (
              <View
                key={a.id}
                style={[styles.kartu, aktif && styles.kartuAktif]}
              >
                <View style={styles.heading}>
                  <Ionicons name="location" size={16} color={colors.dark} />
                  <Text style={styles.nama}>{judul}</Text>
                </View>
                <Text style={styles.penerima}>{a.namaPenerima}</Text>
                <Text style={styles.alamat}>{formatAlamatLengkap(a)}</Text>
                {a.noHp ? (
                  <Text style={styles.alamat}>({samarkanNoHp(a.noHp)})</Text>
                ) : null}
                <Button
                  label={aktif ? "Terpilih" : "Pilih"}
                  size="md"
                  disabled={aktif}
                  onPress={() => {
                    pilih(a.id);
                    router.back();
                  }}
                  style={styles.tombol}
                />
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  penerima: { fontSize: 13, fontWeight: "700", color: colors.text },
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md },
  info: { fontSize: 12, color: colors.muted },
  kartu: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  kartuAktif: { borderColor: colors.primary },
  heading: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  nama: { flex: 1, fontSize: 13, fontWeight: "700", color: colors.text },
  alamat: { fontSize: 12, lineHeight: 18, color: colors.muted },
  tombol: { alignSelf: "flex-end", minWidth: 100, marginTop: spacing.sm },
});
