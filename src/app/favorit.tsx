import KartuFavorit from "@/components/favorit/kartufavorit";
import KonfirmasiHapusFavorit from "@/components/favorit/konfirmasihapusfavorit";
import ChipGroup from "@/components/ui/chipgroup";
import HeaderTab from "@/components/ui/headertab";
import ScreenState from "@/components/ui/screenstate";
import SearchField from "@/components/ui/searchfield";
import { useFavorit } from "@/context/favorit";
import { useKatalog } from "@/context/katalog";
import { FILTER_FAVORIT_SEMUA, FILTER_FAVORIT_TETAP } from "@/data/favorit";
import { JUMLAH_NOTIFIKASI_BARU } from "@/data/notifikasi";
import { KATEGORI_PRODUK_SEMUA } from "@/data/produk";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import TarikSegarkan from "@/components/ui/tariksegarkan";
import { useAlamat } from "@/context/alamat";
import { useSesi } from "@/context/sesi";
import { favoritRepository, ProdukFavorit } from "@/services/favoritrepository";
import { saringFavorit } from "@/utils/favorit";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { popup } from "@/components/ui/popup";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const T = TEKS.favorit;

export default function FavoritScreen() {
  const router = useRouter();
  const { idServer, hapus } = useFavorit();
  const { kategori, pasar } = useKatalog();
  const { masuk } = useSesi();
  const { terpilih } = useAlamat();
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState(FILTER_FAVORIT_SEMUA);
  const [targetHapus, setTargetHapus] = useState<ProdukFavorit | null>(null);
  const [data, setData] = useState<{
    pasarId: number;
    produk: ProdukFavorit[];
  }>();
  const [galat, setGalat] = useState(false);

  const pasarId = masuk ? (terpilih?.pasarId ?? pasar?.id) : undefined;
  const pasarRef = useRef(pasarId);
  pasarRef.current = pasarId;

  const muat = useCallback(async () => {
    if (pasarId === undefined) return;
    const produk = await favoritRepository.ambilProduk(pasarId);
    if (pasarRef.current !== pasarId) return; // respons pasar lama, abaikan
    setData({ pasarId, produk });
    setGalat(false);
  }, [pasarId]);

  // Dimuat tiap layar dibuka dan tiap pasar berganti
  useFocusEffect(
    useCallback(() => {
      muat().catch(() => setGalat(true));
    }, [muat]),
  );

  const semuaFavorit = useMemo(
    () =>
      data && data.pasarId === pasarId
        ? data.produk.filter((p) => idServer.includes(p.idProduk))
        : [],
    [data, pasarId, idServer],
  );
  const memuat = !galat && pasarId !== undefined && data?.pasarId !== pasarId;
  const daftarFavorit = useMemo(
    () => saringFavorit(semuaFavorit, cari, filter),
    [semuaFavorit, cari, filter],
  );
  const filterFavorit = useMemo(
    () => [
      ...FILTER_FAVORIT_TETAP,
      ...kategori.filter((k) => k.id !== KATEGORI_PRODUK_SEMUA),
    ],
    [kategori],
  );
  const belumAdaFavorit = semuaFavorit.length === 0;
  const konfirmasiHapus = async () => {
    if (!targetHapus) return;
    try {
      await hapus(targetHapus.idProduk);
    } catch {
      popup.alert(T.gagalHapus.judul, T.gagalHapus.pesan);
    } finally {
      setTargetHapus(null);
    }
  };

  return (
    <View style={styles.screen}>
      <HeaderTab
        judul={T.judul}
        jumlahBadge={JUMLAH_NOTIFIKASI_BARU}
        onKembali={() => router.back()}
      />

      <ScrollView
        refreshControl={<TarikSegarkan muat={muat} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.titleBar}>
          <Text style={styles.title}>{T.daftarJudul}</Text>
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {T.jumlah(semuaFavorit.length)}
            </Text>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <SearchField
            value={cari}
            onChangeText={setCari}
            onSubmit={() => undefined}
            placeholder={T.cari}
            icon="search-outline"
          />
        </View>

        <View style={styles.filters}>
          <ChipGroup
            items={filterFavorit}
            selectedId={filter}
            onSelect={setFilter}
            scroll
          />
        </View>

        {memuat ? (
          <ScreenState loading />
        ) : galat && belumAdaFavorit ? (
          <ScreenState message="Favorit belum bisa dimuat. Tarik ke bawah untuk mencoba lagi." />
        ) : daftarFavorit.length > 0 ? (
          <View style={styles.list}>
            {daftarFavorit.map((produk) => (
              <KartuFavorit
                namaPasar={terpilih?.pasarNama ?? pasar?.nama}
                key={produk.id}
                produk={produk}
                onDetail={() =>
                  router.push({
                    pathname: "/produk/[id]",
                    params: { id: produk.id },
                  })
                }
                onHapus={() => setTargetHapus(produk)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={48} color={colors.muted} />
            <Text style={styles.emptyTitle}>
              {belumAdaFavorit ? T.kosong.judul : T.tidakCocok.judul}
            </Text>
            <Text style={styles.emptyText}>
              {belumAdaFavorit ? T.kosong.pesan : T.tidakCocok.pesan}
            </Text>
            {belumAdaFavorit ? (
              <Pressable
                style={styles.shopButton}
                onPress={() => router.navigate("/")}
              >
                <Text style={styles.shopButtonText}>{T.kosong.mulai}</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </ScrollView>

      <KonfirmasiHapusFavorit
        visible={!!targetHapus}
        namaProduk={targetHapus?.nama}
        onBatal={() => setTargetHapus(null)}
        onKonfirmasi={() => void konfirmasiHapus()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingBottom: spacing.xl },
  promo: { marginTop: 8 },
  titleBar: {
    marginHorizontal: 8,
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: colors.white, fontSize: 14, fontWeight: "700" },
  countPill: {
    backgroundColor: colors.glass,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  countText: { color: colors.white, fontSize: 9, fontWeight: "600" },
  searchWrap: { paddingHorizontal: 10, marginTop: 8 },
  filters: { marginTop: 4 },
  list: { paddingHorizontal: 10, paddingTop: 8 },
  empty: {
    marginHorizontal: 14,
    marginTop: 18,
    padding: 24,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    alignItems: "center",
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 10,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 6,
  },
  shopButton: {
    backgroundColor: colors.dark,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 14,
  },
  shopButtonText: { color: colors.white, fontWeight: "700", fontSize: 12 },
});
