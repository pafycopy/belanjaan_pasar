import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import KartuUlasan from "@/components/produk/ulasan/kartuulasan";
import PapanRingkasan from "@/components/produk/ulasan/papanringkasan";
import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import { TEKS } from "@/data/teks";
import { useUlasanProduk } from "@/hooks/useulasanproduk";
import { colors, radius, spacing } from "@/theme";

const T = TEKS.produk.ulasan;
const FILTER: (number | undefined)[] = [undefined, 5, 4, 3, 2, 1];

export default function SemuaUlasan() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={T.judulLayar} />
      {id ? (
        <IsiSemuaUlasan produkId={id} />
      ) : (
        <ScreenState message={TEKS.produk.tidakDitemukan} />
      )}
    </View>
  );
}

function IsiSemuaUlasan({ produkId }: { produkId: string }) {
  const [bintang, setBintang] = useState<number | undefined>(undefined);
  const { ulasan, ringkasan, memuat, memuatLagi, galat, muatLagi, muatUlang } =
    useUlasanProduk(produkId, { perHalaman: 10, bintang });

  const header = ringkasan ? (
    <View style={styles.header}>
      <PapanRingkasan ringkasan={ringkasan} />
      <View style={styles.filter}>
        {FILTER.map((b) => {
          const aktif = b === bintang;
          const total =
            b === undefined
              ? ringkasan.jumlah
              : ringkasan.sebaran[b as 1 | 2 | 3 | 4 | 5];
          return (
            <Pressable
              key={b ?? "semua"}
              style={[styles.chip, aktif && styles.chipAktif]}
              onPress={() => setBintang(b)}
            >
              {b !== undefined ? (
                <Ionicons
                  name="star"
                  size={12}
                  color={aktif ? colors.white : colors.gold}
                />
              ) : null}
              <Text style={[styles.teksChip, aktif && styles.teksChipAktif]}>
                {b === undefined ? T.semua : b} ({total})
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  ) : undefined;

  const kosong = memuat ? (
    <View style={styles.tengah}>
      <ActivityIndicator color={colors.primary} />
    </View>
  ) : galat ? (
    <View style={styles.tengah}>
      <Text style={styles.teksPudar}>{T.gagal}</Text>
      <Pressable onPress={muatUlang} hitSlop={8}>
        <Text style={styles.coba}>{T.coba}</Text>
      </Pressable>
    </View>
  ) : (
    <View style={styles.tengah}>
      <Text style={styles.teksPudar}>
        {bintang ? T.kosongFilter : T.kosongPesan}
      </Text>
    </View>
  );

  return (
    <FlatList
      data={ulasan}
      keyExtractor={(u) => u.id}
      renderItem={({ item }) => <KartuUlasan ulasan={item} />}
      ItemSeparatorComponent={Pemisah}
      ListHeaderComponent={header}
      ListEmptyComponent={kosong}
      ListFooterComponent={
        memuatLagi ? (
          <ActivityIndicator style={styles.footer} color={colors.primary} />
        ) : undefined
      }
      onEndReached={() => void muatLagi()}
      onEndReachedThreshold={0.4}
      contentContainerStyle={styles.isi}
    />
  );
}

function Pemisah() {
  return <View style={styles.pemisah} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  isi: { padding: spacing.lg, paddingBottom: spacing.xl },
  header: { gap: spacing.md, marginBottom: spacing.md },
  filter: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipAktif: {
    backgroundColor: colors.primaryDeep,
    borderColor: colors.primaryDeep,
  },
  teksChip: { fontSize: 12, fontWeight: "700", color: colors.textSoft },
  teksChipAktif: { color: colors.white },
  pemisah: { height: spacing.md },
  tengah: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  teksPudar: { fontSize: 12, color: colors.textSoft, textAlign: "center" },
  coba: { fontSize: 13, fontWeight: "700", color: colors.primaryDeep },
  footer: { paddingVertical: spacing.lg },
});
