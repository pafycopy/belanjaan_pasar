import { StyleSheet, View } from "react-native";
import { colors } from "@/theme";

type Props = { dipilih: boolean; ukuran?: number };

// Penanda pilihan tunggal: lingkaran kosong, atau lingkaran hijau tua berisi titik bila dipilih
export default function Radio({ dipilih, ukuran = 16 }: Props) {
  const bulat = (d: number) => ({ width: d, height: d, borderRadius: d / 2 });

  return (
    <View style={[styles.cincin, bulat(ukuran), dipilih && styles.cincinAktif]}>
      {dipilih ? <View style={[styles.titik, bulat(ukuran / 2)]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cincin: {
    borderWidth: 1.5,
    borderColor: "#9ca3af",
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cincinAktif: { borderColor: "#006b35", borderWidth: 2 },
  titik: { backgroundColor: "#006b35" },
});