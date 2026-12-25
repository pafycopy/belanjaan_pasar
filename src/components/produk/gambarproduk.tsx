import { Image, ImageSource } from "expo-image";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "@/theme";

type Props = {
  gambar?: ImageSource | number;
  style?: StyleProp<ViewStyle>;
  fit?: "cover" | "contain";
  habis?: boolean;
};

export default function GambarProduk({
  gambar,
  style,
  fit = "cover",
  habis = false,
}: Props) {
  return (
    <View style={[styles.kotak, style]}>
      {gambar ? (
        <Image
          source={gambar}
          style={StyleSheet.absoluteFill}
          contentFit={fit}
        />
      ) : (
        <Ionicons name="image-outline" size={32} color={colors.placeholder} />
      )}
      {habis ? (
        <View style={[StyleSheet.absoluteFill, styles.tirai]}>
          <Text style={styles.label}>Stok habis</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kotak: {
    width: "100%",
    aspectRatio: 1, // bawaan persegi; timpa lewat `style` kalau card butuh bentuk lain
    overflow: "hidden", // memotong gambar sesuai sudut membulat
    borderRadius: radius.sm,
    backgroundColor: colors.fieldBg,
    alignItems: "center",
    justifyContent: "center",
  },
  tirai: {
    backgroundColor: "rgba(255,255,255,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    color: colors.white,
    backgroundColor: colors.overlay,
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
});
