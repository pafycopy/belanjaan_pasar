import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";
import {
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import KartuProduk from "@/components/produk/kartuproduk";
import { useKatalog } from "@/context/katalog";
import { useFavorit } from "@/context/favorit";
import { pencarianRepository } from "@/services/pencarianrepository";
import { colors, radius, spacing } from "@/theme";
import { saringProduk } from "@/utils/produk";

const BATAS_RIWAYAT = 8;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [kata, setKata] = useState("");
  const [riwayat, setRiwayat] = useState<string[]>([]);
  const { isFavorit, toggle } = useFavorit();
  const { produk: daftarProduk } = useKatalog();

  useEffect(() => {
    let aktif = true;
    void pencarianRepository.ambilSemua().then((data) => {
      if (aktif) setRiwayat(data);
    });
    return () => {
      aktif = false;
    };
  }, []);

  const hasil = useMemo(
    () => saringProduk(daftarProduk, kata, "semua"),
    [daftarProduk, kata]
  );
  const sedangMencari = kata.trim().length > 0;
  const produkTampil = sedangMencari ? hasil : daftarProduk;

  const simpanRiwayat = async (teks: string) => {
    const berikutnya = [
      teks,
      ...riwayat.filter(
        (item) => item.toLocaleLowerCase() !== teks.toLocaleLowerCase()
      ),
    ].slice(0, BATAS_RIWAYAT);
    setRiwayat(berikutnya);
    await pencarianRepository.simpan(berikutnya);
  };

  const kirimPencarian = () => {
    const teks = kata.trim();
    if (!teks) return;
    setKata(teks);
    void simpanRiwayat(teks);
    Keyboard.dismiss();
  };

  const pilihRiwayat = (teks: string) => {
    setKata(teks);
    void simpanRiwayat(teks);
    Keyboard.dismiss();
  };

  const hapusRiwayat = async (teks: string) => {
    const berikutnya = riwayat.filter(
      (item) => item.toLocaleLowerCase() !== teks.toLocaleLowerCase()
    );
    setRiwayat(berikutnya);
    await pencarianRepository.simpan(berikutnya);
  };

  const hapusSemuaRiwayat = async () => {
    setRiwayat([]);
    await pencarianRepository.hapusSemua();
  };

  const bukaProduk = (id: string) =>
    router.push({ pathname: "/produk/[id]", params: { id } });

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.backRow}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
        >
          <Ionicons name="arrow-back" size={23} color={colors.white} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.primary} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={kata}
            onChangeText={setKata}
            placeholder="Cari ayam, bebek, ati ampela..."
            placeholderTextColor={colors.placeholder}
            autoFocus
            returnKeyType="search"
            onSubmitEditing={kirimPencarian}
            autoCorrect={false}
          />
          {kata.length > 0 ? (
            <Pressable
              onPress={() => {
                setKata("");
                inputRef.current?.focus();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Hapus kata pencarian"
            >
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {!sedangMencari && riwayat.length > 0 ? (
          <View style={styles.historySection}>
            <View style={styles.historyHeading}>
              <View style={styles.headingLabel}>
                <Ionicons name="time-outline" size={15} color={colors.text} />
                <Text style={styles.historyTitle}>Pencarian Terakhir</Text>
              </View>
              <Pressable
                onPress={() => void hapusSemuaRiwayat()}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Hapus semua riwayat pencarian"
                style={styles.clearAll}
              >
                <Ionicons name="trash-outline" size={15} color={colors.text} />
              </Pressable>
            </View>
            <View style={styles.chips}>
              {riwayat.map((item) => (
                <View key={item} style={styles.historyChip}>
                  <Pressable
                    onPress={() => pilihRiwayat(item)}
                    style={styles.chipMain}
                    accessibilityRole="button"
                    accessibilityLabel={`Cari ${item}`}
                  >
                    <Text style={styles.chipText} numberOfLines={1}>{item}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void hapusRiwayat(item)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus riwayat ${item}`}
                  >
                    <Ionicons name="close" size={13} color={colors.muted} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.catalogSection}>
          <View style={styles.catalogHeading}>
            <Text style={styles.sectionTitle}>
              {sedangMencari ? "Hasil Pencarian" : "Pilihan Terkini"}
            </Text>
            {sedangMencari ? (
              <Text style={styles.resultCount}>{hasil.length} produk</Text>
            ) : null}
          </View>

          {produkTampil.length > 0 ? (
            <FlatList
              key={sedangMencari ? "hasil-pencarian" : "pilihan-terkini"}
              data={produkTampil}
              numColumns={2}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.grid}
              columnWrapperStyle={styles.gridRow}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <KartuProduk
                  produk={item}
                  favorit={isFavorit(item.id)}
                  onToggleFavorit={() => void toggle(item.id)}
                  onPress={() => bukaProduk(item.id)}
                />
              )}
            />
          ) : (
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={42} color={colors.placeholder} />
              <Text style={styles.emptyTitle}>Produk tidak ditemukan</Text>
              <Text style={styles.emptyText}>
                Coba kata kunci lain atau periksa ejaan pencarianmu.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.primary },
  backRow: {
    height: 43,
    backgroundColor: colors.primary,
    justifyContent: "center",
    paddingHorizontal: 13,
  },
  backButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingBottom: spacing.xl, backgroundColor: colors.canvas, flexGrow: 1 },
  searchBox: {
    height: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    marginHorizontal: 14,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  input: { flex: 1, padding: 0, fontSize: 13, color: colors.textStrong },
  historySection: {
    paddingHorizontal: 14,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  historyHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  headingLabel: { flexDirection: "row", alignItems: "center", gap: 7 },
  historyTitle: { color: colors.textStrong, fontSize: 12, fontWeight: "700" },
  clearAll: {
    width: 27,
    height: 27,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  historyChip: {
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingLeft: 10,
    paddingRight: 8,
    paddingVertical: 6,
  },
  chipMain: { maxWidth: 190 },
  chipText: { color: colors.text, fontSize: 11 },
  catalogSection: { paddingTop: spacing.md },
  catalogHeading: {
    minHeight: 32,
    paddingHorizontal: 14,
    marginBottom: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { color: colors.textStrong, fontSize: 14, fontWeight: "800" },
  resultCount: { color: colors.muted, fontSize: 11 },
  grid: { paddingHorizontal: 8, paddingBottom: 24 },
  gridRow: { justifyContent: "space-between" },
  empty: {
    minHeight: 250,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: { marginTop: 12, color: colors.textStrong, fontSize: 15, fontWeight: "800" },
  emptyText: { marginTop: 6, color: colors.muted, fontSize: 12, textAlign: "center", lineHeight: 18 },
});
