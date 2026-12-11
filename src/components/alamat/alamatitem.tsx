import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "@/theme";
import { Alamat } from "@/types/alamat";
import { gayaKategori } from "@/data/kategorialamat";
import { TEKS } from "@/data/teks";

type Props = {
  alamat: Alamat;
  terpilih: boolean;
  onPress: () => void; // ketuk kartu: buka halaman ubah alamat
  onGunakan: () => void; // tombol "Gunakan": jadikan alamat pengantaran
};

export default function AlamatItem({
  alamat,
  terpilih,
  onPress,
  onGunakan,
}: Props) {
  const gaya = gayaKategori(alamat.kategori);
  // full_address dari server; alamat lama yang belum dipecah tetap punya fallback
  const alamatTeks = alamat.alamatLengkap || alamat.jalan;
  const adaChip = !!alamat.pasarNama || alamat.jarakKm != null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={TEKS.daftar.ubahHint}
      style={({ pressed }) => [
        styles.item,
        terpilih && styles.itemTerpilih,
        pressed && styles.ditekan,
      ]}
    >
      {/* Baris atas: ikon kategori, nama, status pemakaian */}
      <View style={styles.atas}>
        <View style={[styles.ikon, { backgroundColor: gaya.bg }]}>
          <Ionicons name={gaya.icon} size={18} color={gaya.fg} />
        </View>

        <View style={styles.judul}>
          <View style={styles.namaRow}>
            <Text style={styles.nama} numberOfLines={1}>
              {alamat.namaPenerima}
            </Text>
            {alamat.isUtama ? (
              <View style={styles.utama}>
                <Text style={styles.utamaText}>Utama</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.kategori} numberOfLines={1}>
            {alamat.kategori}
          </Text>
        </View>

        {terpilih ? (
          <View style={styles.dipakai}>
            <Ionicons
              name="checkmark-circle"
              size={14}
              color={colors.primary}
            />
            <Text style={styles.dipakaiText}>{TEKS.dipakai}</Text>
          </View>
        ) : (
          <Pressable style={styles.gunakan} onPress={onGunakan}>
            <Text style={styles.gunakanText}>{TEKS.gunakan}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.garis} />

      {/* Nomor HP penerima */}
      {alamat.noHp ? (
        <View style={styles.baris}>
          <Ionicons name="call-outline" size={14} color={colors.muted} />
          <Text style={styles.noHp}>{alamat.noHp}</Text>
        </View>
      ) : null}

      {/* Alamat lengkap (full_address) */}
      <View style={styles.baris}>
        <Ionicons name="location-outline" size={14} color={colors.muted} />
        <Text style={styles.alamat} numberOfLines={3}>
          {alamatTeks}
        </Text>
      </View>

      {/* Pasar yang melayani dan jarak tempuh */}
      {adaChip ? (
        <View style={styles.chips}>
          {alamat.pasarNama ? (
            <View style={[styles.chip, styles.chipPasar]}>
              <Ionicons
                name="storefront-outline"
                size={12}
                color={colors.primaryDeep}
              />
              <Text
                style={[styles.chipText, { color: colors.primaryDeep }]}
                numberOfLines={1}
              >
                {alamat.pasarNama}
              </Text>
            </View>
          ) : null}
          {alamat.jarakKm != null ? (
            <View style={[styles.chip, styles.chipJarak]}>
              <Ionicons name="navigate-outline" size={12} color={colors.info} />
              <Text style={[styles.chipText, { color: colors.info }]}>
                {alamat.jarakKm.toFixed(1)} km
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 8,
    shadowColor: colors.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  itemTerpilih: { borderColor: colors.primary },
  ditekan: { opacity: 0.85 },

  atas: { flexDirection: "row", alignItems: "center", gap: 10 },
  ikon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  judul: { flex: 1 },
  namaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  nama: { fontSize: 14, fontWeight: "700", color: colors.text, flexShrink: 1 },
  kategori: { fontSize: 11, color: colors.muted, marginTop: 1 },
  utama: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  utamaText: { fontSize: 10, fontWeight: "700", color: colors.primary },

  dipakai: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
  },
  dipakaiText: { fontSize: 11, fontWeight: "700", color: colors.primary },
  gunakan: {
    backgroundColor: colors.accentSoftStrong,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  gunakanText: { fontSize: 11, fontWeight: "700", color: colors.text },

  garis: { height: 1, backgroundColor: colors.border },
  baris: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  noHp: { fontSize: 12, fontWeight: "600", color: colors.text, flex: 1 },
  alamat: { fontSize: 12, color: colors.textSoft, lineHeight: 17, flex: 1 },

  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: "100%",
  },
  chipPasar: { backgroundColor: colors.primarySoft },
  chipJarak: { backgroundColor: colors.infoSoft },
  chipText: { fontSize: 11, fontWeight: "600", flexShrink: 1 },
});