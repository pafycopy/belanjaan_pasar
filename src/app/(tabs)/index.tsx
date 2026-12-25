import { ScrollView, View, Text, StyleSheet, Linking } from "react-native";
import { useRouter } from "expo-router";
import { colors } from "@/theme";
import HeaderAddress from "@/components/beranda/headeraddress";
import SearchBar from "@/components/beranda/searchbar";
import PromoCarousel, { type Promo } from "@/components/beranda/promocarousel";
import KiosStatusCard from "@/components/beranda/kiosstatuscard";
import MenuGrid, { MenuItem } from "@/components/beranda/menugrid";
import KartuProduk from "@/components/produk/kartuproduk";
import KatalogState from "@/components/produk/katalogstate";
import { useKatalog } from "@/context/katalog";
import { useAlamat } from "@/context/alamat";
import { useFavorit } from "@/context/favorit";
import { useKeranjang } from "@/context/keranjang";
import { useBanner } from "@/hooks/usebanner";
import { JAM_KIOS, menuItems } from "@/data/beranda";
import { JUMLAH_NOTIFIKASI_BARU } from "@/data/notifikasi";
import { TEKS } from "@/data/teks";
import { useBadge, type Badge } from "@/context/badge";
import TarikSegarkan from "@/components/ui/tariksegarkan";

export default function Beranda() {
  const router = useRouter();
  const { terpilih, memuat } = useAlamat();
  const { jumlahBaris } = useKeranjang();
  const { isFavorit, toggle } = useFavorit();
  const badge = useBadge();
  const {
    produk: daftarProduk,
    pasar,
    status,
    pesanGalat,
    muatUlang,
    segarkan,
  } = useKatalog();
  const banner = useBanner(pasar?.id);

  const promoBanner: Promo[] = banner.map((b) => ({
    id: b.id,
    tag: "",
    title: b.judul,
    description: "",
    image: b.gambar,
    hanyaGambar: true,
  }));

  const bukaBanner = (promo: Promo) => {
    const b = banner.find((x) => x.id === promo.id);
    if (!b?.nilai) return;
    if (b.tujuan === "product") {
      router.push({ pathname: "/produk/[id]", params: { id: b.nilai } });
    } else if (b.tujuan === "category") {
      router.push({ pathname: "/produk", params: { kategori: b.nilai } });
    } else if (b.tujuan === "url") {
      void Linking.openURL(b.nilai);
    }
  };

  const menu: MenuItem[] = menuItems.map(({ href, ...item }) => ({
    ...item,
    badge: badge[item.id as keyof Badge],
    onPress: () => router.push(href),
  }));

  const alamatHeader = memuat
    ? TEKS.header.memuat
    : terpilih
      ? (terpilih.alamatLengkap ?? terpilih.jalan)
      : TEKS.header.kosong;

  return (
    <View style={styles.screen}>
      <HeaderAddress
        address={alamatHeader}
        cartCount={jumlahBaris}
        hasNotification={JUMLAH_NOTIFIKASI_BARU > 0}
        onPressAddress={() => router.push("/alamat")}
        onPressCart={() => router.push("/keranjang")}
        onPressNotification={() => router.push("/notifikasi")}
      />

      <ScrollView
        refreshControl={<TarikSegarkan muat={segarkan} />}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchWrap}>
          <SearchBar
            placeholder={TEKS.beranda.cari}
            onPress={() => router.push("/search")}
          />
        </View>

        {promoBanner.length > 0 ? (
          <PromoCarousel
            promos={promoBanner}
            onPressPromo={bukaBanner}
            style={styles.promo}
            cardHeight={170}
          />
        ) : null}

        <View style={styles.kiosWrap}>
          <KiosStatusCard openAt={JAM_KIOS.buka} closeAt={JAM_KIOS.tutup} />
        </View>

        <View style={styles.shortcutPanel}>
          <MenuGrid items={menu} />
        </View>

        <View style={styles.recommendationSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{TEKS.produk.rekomendasi}</Text>
          </View>

          {daftarProduk.length === 0 ? (
            <KatalogState
              galat={status === "galat"}
              pesan={pesanGalat}
              onUlang={muatUlang}
            />
          ) : null}

          <View style={styles.productGrid}>
            {daftarProduk.map((produk) => (
              <KartuProduk
                key={produk.id}
                produk={produk}
                favorit={isFavorit(produk.id)}
                onToggleFavorit={() => void toggle(produk.id)}
                onPress={() =>
                  router.push({
                    pathname: "/produk/[id]",
                    params: { id: produk.id },
                  })
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  searchWrap: {
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  promo: {
    marginTop: 10,
  },
  kiosWrap: {
    paddingHorizontal: 8,
    marginTop: 10,
  },
  shortcutPanel: {
    backgroundColor: colors.white,
    marginHorizontal: 0,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingTop: 26,
    paddingBottom: 14,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
  },
  recommendationSection: {
    marginHorizontal: 4,
    marginTop: 0,
    backgroundColor: colors.canvas,
  },
  sectionHeading: {
    backgroundColor: colors.canvas,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingTop: 2,
  },
});
