import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import ItemRiwayatPoin from "@/components/poin/itemriwayatpoin";
import Button from "@/components/ui/button";
import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import { TEKS } from "@/data/teks";
import { ApiError } from "@/services/api";
import { poinRepository } from "@/services/poinrepository";
import { colors, spacing } from "@/theme";
import { TransaksiPoin } from "@/types/poin";

export default function RiwayatPoinScreen() {
  const T = TEKS.poin.daftarRiwayat;
  const [data, setData] = useState<TransaksiPoin[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [menyegarkan, setMenyegarkan] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const halaman = useRef(1);
  const adaBerikutnya = useRef(false);
  const sibuk = useRef(false); // cegah halaman yang sama diminta dua kali

  const muat = useCallback(async (nomor: number) => {
    if (sibuk.current) return;
    sibuk.current = true;
    setGalat(null);
    try {
      const hasil = await poinRepository.riwayat(nomor);
      halaman.current = nomor;
      adaBerikutnya.current = hasil.adaBerikutnya;
      setData((lama) => {
        if (nomor === 1) return hasil.data;
        // Transaksi baru bisa menggeser halaman: buang yang sudah tampil
        const ada = new Set(lama.map((t) => t.id));
        return [...lama, ...hasil.data.filter((t) => !ada.has(t.id))];
      });
    } catch (error) {
      setGalat(error instanceof ApiError ? error.message : "Terjadi kesalahan, coba lagi.");
    } finally {
      sibuk.current = false;
      setMemuat(false);
      setMenyegarkan(false);
    }
  }, []);

  useEffect(() => {
    void muat(1);
  }, [muat]);

  const segarkan = () => {
    if (sibuk.current) return;
    setMenyegarkan(true);
    void muat(1);
  };

  const lanjut = () => {
    if (adaBerikutnya.current && !galat) void muat(halaman.current + 1);
  };

  const cobaLagi = () => {
    if (data.length === 0) {
      setMemuat(true);
      void muat(1);
    } else {
      void muat(adaBerikutnya.current ? halaman.current + 1 : 1);
    }
  };

  const tombolUlang = (
    <Button label={T.cobaLagi} size="md" onPress={cobaLagi} style={styles.tombol} />
  );

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={TEKS.poin.riwayat} />

      {memuat ? (
        <ScreenState loading />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(t) => String(t.id)}
          renderItem={({ item }) => <ItemRiwayatPoin item={item} />}
          contentContainerStyle={styles.daftar}
          onEndReached={lanjut}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl refreshing={menyegarkan} onRefresh={segarkan} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.kosong}>
              <ScreenState message={galat ?? T.kosong} />
              {galat ? tombolUlang : null}
            </View>
          }
          ListFooterComponent={
            data.length === 0 ? undefined : galat ? (
              tombolUlang
            ) : adaBerikutnya.current ? (
              <ActivityIndicator color={colors.primary} />
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  daftar: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
  kosong: { flex: 1, justifyContent: "center", paddingBottom: spacing.xl },
  tombol: { alignSelf: "center", paddingHorizontal: spacing.xl },
});