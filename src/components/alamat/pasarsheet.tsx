import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "@/theme";
import { formatKm } from "@/utils/jarak";
import type { PasarPilihan } from "@/services/lokasiservice";

type Props = {
  pasar: PasarPilihan[];
  terpilihId: number | null;
  onPilih: (p: PasarPilihan) => void;
  onTutup: () => void;
};

// Lembar pilihan pasar (dropdown) untuk alamat yang dilayani lebih dari satu pasar
export default function PasarSheet({ pasar, terpilihId, onPilih, onTutup }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onTutup}>
      <Pressable style={s.overlay} onPress={onTutup} />
      <View style={[s.sheet, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={s.judul}>Pilih Pasar</Text>
        <ScrollView style={{ maxHeight: 360 }}>
          {pasar.map((p) => {
            const aktif = p.id === terpilihId;
            return (
              <Pressable
                key={p.id}
                style={[s.baris, aktif && s.barisAktif]}
                onPress={() => onPilih(p)}
              >
                <Ionicons
                  name={aktif ? "radio-button-on" : "radio-button-off"}
                  size={20}
                  color={aktif ? colors.primary : colors.muted}
                />
                <View style={{ flex: 1 }}>
                  <Text style={s.nama}>{p.nama}</Text>
                  <Text style={s.detail}>
                    {formatKm(p.jarakKm)} km jarak tempuh
                    {p.durasiMenit ? ` • ±${p.durasiMenit} menit` : ""}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: 12,
  },
  judul: { fontSize: 15, fontWeight: "800", color: colors.text },
  baris: {
    flexDirection: "row", alignItems: "center", gap: 10, padding: 12,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: 8,
  },
  barisAktif: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  nama: { fontSize: 13, fontWeight: "800", color: colors.text },
  detail: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
