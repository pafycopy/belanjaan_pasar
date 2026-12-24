import { Pressable, StyleSheet, Text, View } from "react-native";
import Stepper from "@/components/ui/stepper";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { kapital } from "@/utils/produk";
import { MIN_JUMLAH } from "@/utils/angka";

type Props = {
  satuan: string;
  pilihan: readonly number[]; // tombol jumlah cepat
  jumlah: number;
  maks: number;
  onUbah: (n: number) => void;
  onCustom: () => void;
};

// Kartu "Pilih Jumlah": chip jumlah cepat (boleh turun baris) + stepper di baris sendiri.
// Chip yang cocok dengan jumlah saat ini menyala; jumlah lain dianggap Custom.
export default function PilihJumlah({ satuan, pilihan, jumlah, maks, onUbah, onCustom }: Props) {
  const adaCocok = pilihan.includes(jumlah);

  return (
    <View style={styles.kartu}>
      <Text style={styles.judul}>{TEKS.produk.varian}</Text>

      <View style={styles.chips}>
        {pilihan.map((n) => {
          const aktif = n === jumlah;
          const mati = n > maks;
          return (
            <Pressable
              key={n}
              style={[styles.chip, aktif && styles.chipAktif, mati && styles.chipMati]}
              disabled={mati}
              onPress={() => onUbah(n)}
            >
              <Text style={[styles.teksChip, aktif && styles.teksAktif]}>
                {n} {kapital(satuan)}
              </Text>
            </Pressable>
          );
        })}
        {pilihan.length < 5 ? (
          <Pressable
            style={[styles.chip, !adaCocok && styles.chipAktif]}
            onPress={onCustom}
          >
            <Text style={[styles.teksChip, !adaCocok && styles.teksAktif]}>{TEKS.produk.custom}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.garis} />

      <View style={styles.barisStepper}>
        <Text style={styles.labelStepper}>Atur jumlah</Text>
        <Stepper value={jumlah} onChange={onUbah} min={MIN_JUMLAH} max={maks} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kartu: { backgroundColor: colors.white, borderRadius: radius.card, padding: spacing.lg, gap: spacing.md },
  judul: { fontSize: 15, fontWeight: "800", color: colors.textStrong },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    minWidth: 64,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentSoftStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  chipAktif: { backgroundColor: colors.dark, borderColor: colors.dark },
  chipMati: { opacity: 0.4 },
  teksChip: { fontSize: 13, fontWeight: "700", color: colors.text },
  teksAktif: { color: colors.white },
  garis: { height: 1, backgroundColor: colors.border },
  barisStepper: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  labelStepper: { fontSize: 13, color: colors.textSoft },
});