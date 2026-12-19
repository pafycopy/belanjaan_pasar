import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import KartuUlasan from "@/components/produk/ulasan/kartuulasan";
import PapanRingkasan from "@/components/produk/ulasan/papanringkasan";
import { TEKS } from "@/data/teks";
import { useUlasanProduk } from "@/hooks/useulasanproduk";
import { colors, radius, spacing } from "@/theme";

const T = TEKS.produk.ulasan;
const TAMPIL = 3;

// Bagian "Ulasan Pelanggan" di bawah Catatan Khusus: ringkasan bintang + 3 ulasan terbaru + tombol lihat semua.
export default function BagianUlasan({ produkId }: { produkId: string }) {
  const router = useRouter();
  const { ulasan, ringkasan, memuat, galat, muatUlang } = useUlasanProduk(produkId, {
    perHalaman: TAMPIL,
  });

  const bukaSemua = () =>
    router.push({ pathname: "/produk/ulasan/[id]", params: { id: produkId } });

  return (
    <View style={styles.wrap}>
      <Text style={styles.judul}>{T.judul}</Text>

      {memuat && !ringkasan ? (
        <View style={styles.tengah}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : galat && !ringkasan ? (
        <View style={styles.tengah}>
          <Text style={styles.teksPudar}>{T.gagal}</Text>
          <Pressable onPress={muatUlang} hitSlop={8}>
            <Text style={styles.coba}>{T.coba}</Text>
          </Pressable>
        </View>
      ) : !ringkasan || ringkasan.jumlah === 0 ? (
        <View style={styles.kosong}>
          <View style={styles.lingkar}>
            <Ionicons name="chatbubble-ellipses-outline" size={26} color={colors.primaryDeep} />
          </View>
          <Text style={styles.kosongJudul}>{T.kosongJudul}</Text>
          <Text style={styles.teksPudar}>{T.kosongPesan}</Text>
        </View>
      ) : (
        <>
          <PapanRingkasan ringkasan={ringkasan} />

          <View style={styles.daftar}>
            {ulasan.map((u) => (
              <KartuUlasan key={u.id} ulasan={u} />
            ))}
          </View>

          {ringkasan.jumlah > TAMPIL ? (
            <Pressable style={styles.tombolSemua} onPress={bukaSemua}>
              <Text style={styles.teksTombol}>{T.lihatSemua(ringkasan.jumlah)}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primaryDeep} />
            </Pressable>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  judul: { fontSize: 18, fontWeight: "800", color: colors.text },
  daftar: { gap: spacing.md },
  tengah: { alignItems: "center", gap: spacing.sm, paddingVertical: spacing.xl },
  teksPudar: { fontSize: 12, color: colors.textSoft, textAlign: "center" },
  coba: { fontSize: 13, fontWeight: "700", color: colors.primaryDeep },
  kosong: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    alignItems: "center",
    gap: 6,
    padding: spacing.xl,
  },
  lingkar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  kosongJudul: { fontSize: 14, fontWeight: "800", color: colors.textStrong },
  tombolSemua: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    height: 46,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.primaryDeep,
    backgroundColor: colors.white,
  },
  teksTombol: { fontSize: 14, fontWeight: "700", color: colors.primaryDeep },
});