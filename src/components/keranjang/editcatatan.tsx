import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radius, spacing } from "@/theme";
import InputBerhitung from "@/components/ui/inputberhitung";

type Props = {
  namaProduk: string;
  awal: string;
  onSimpan: (catatan: string) => void;
  onTutup: () => void;
};

export default function EditCatatan({
  namaProduk,
  awal,
  onSimpan,
  onTutup,
}: Props) {
  const [teks, setTeks] = useState(awal);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onTutup}
    >
      <KeyboardAvoidingView
        style={styles.latar}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Ketuk area gelap = batal */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onTutup} />

        <View style={styles.kartu}>
          <Text style={styles.judul}>Edit Catatan</Text>
          <Text style={styles.nama} numberOfLines={1}>
            {namaProduk}
          </Text>

          <InputBerhitung
            style={styles.input}
            wadahStyle={styles.wadahInput}
            value={teks}
            onChangeText={setTeks}
            placeholder="Tulis catatan untuk produk ini"
            placeholderTextColor={colors.placeholder}
            maxLength={255}
            autoFocus
          />

          <View style={styles.aksi}>
            <Pressable
              style={[styles.tombol, styles.kosongkan]}
              onPress={() => setTeks("")}
            >
              <Text style={styles.teksKosongkan}>Kosongkan</Text>
            </Pressable>
            <Pressable
              style={[styles.tombol, styles.simpan]}
              onPress={() => onSimpan(teks)}
            >
              <Text style={styles.teksSimpan}>Simpan</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  latar: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.overlay,
  },
  kartu: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  judul: { fontSize: 16, fontWeight: "700", color: colors.textStrong },
  nama: { fontSize: 12, color: colors.muted, marginTop: 2 },
  input: {
    minHeight: 90,
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    fontSize: 14,
    color: colors.text,
    textAlignVertical: "top",
  },
  aksi: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg },
  tombol: {
    flex: 1,
    height: 44,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  kosongkan: { borderWidth: 1, borderColor: colors.borderStrong },
  simpan: { backgroundColor: colors.dark },
  teksKosongkan: { fontSize: 14, fontWeight: "700", color: colors.textSoft },
  teksSimpan: { fontSize: 14, fontWeight: "700", color: colors.white },
  wadahInput: { marginTop: spacing.md },
});
