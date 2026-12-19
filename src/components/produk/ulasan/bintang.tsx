import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { colors } from "@/theme";

type Props = { nilai: number; ukuran?: number };

// Baris lima bintang; mendukung setengah bintang untuk rata-rata (mis. 4.5).
export default function Bintang({ nilai, ukuran = 14 }: Props) {
  return (
    <View style={styles.baris}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={nilai >= n ? "star" : nilai >= n - 0.5 ? "star-half" : "star-outline"}
          size={ukuran}
          color={colors.gold}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  baris: { flexDirection: "row", gap: 2 },
});