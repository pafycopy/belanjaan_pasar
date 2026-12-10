import { colors, radius } from "@/theme";
import { IconName } from "@/types/ui";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

export type JenisPopup = "sukses" | "peringatan" | "bahaya" | "info";

export type TombolPopup = {
  text: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
};

type Opsi = { jenis?: JenisPopup; ikon?: IconName };

type Item = {
  id: number;
  judul: string;
  pesan?: string;
  tombol: TombolPopup[];
  jenis: JenisPopup;
  ikon?: IconName;
};

// Warna per jenis: aksen = lingkaran ikon, lembut = lingkaran luar, tombol = tombol utama
const PALET: Record<
  JenisPopup,
  { aksen: string; lembut: string; tombol: string; ikon: IconName }
> = {
  sukses: {
    aksen: colors.primary,
    lembut: colors.primarySoft,
    tombol: colors.dark,
    ikon: "checkmark",
  },
  peringatan: {
    aksen: colors.gold,
    lembut: colors.goldSoft,
    tombol: colors.orange,
    ikon: "alert",
  },
  bahaya: {
    aksen: colors.danger,
    lembut: colors.dangerSoft,
    tombol: colors.dangerDark,
    ikon: "close",
  },
  info: {
    aksen: colors.info,
    lembut: colors.infoSoft,
    tombol: colors.info,
    ikon: "information",
  },
};

// Kalau jenis tidak ditulis, ditebak dari tombol dan judulnya
function tebakJenis(judul: string, tombol: TombolPopup[]): JenisPopup {
  if (tombol.some((t) => t.style === "destructive")) return "bahaya";
  if (
    /gagal|ditolak|error|tidak dapat|di luar jangkauan|belum cukup|berakhir/i.test(
      judul,
    )
  )
    return "bahaya";
  if (
    /berhasil|terima kasih|selesai|sukses|diperbarui|masuk keranjang|diklaim/i.test(
      judul,
    )
  )
    return "sukses";
  if (/segera hadir/i.test(judul)) return "info";
  // pertanyaan dengan tombol Batal = minta persetujuan (mis. "Tukar voucher?", "Sudah transfer?")
  if (judul.trim().endsWith("?") && tombol.some((t) => t.style === "cancel"))
    return "sukses";
  return "peringatan";
}

let kirim: ((item: Omit<Item, "id">) => void) | null = null;
let hitung = 0;

export const popup = {
  // Pengganti langsung popup.alert(judul, pesan, tombol). Opsi ke-4 (opsional) untuk paksa jenis/ikon.
  alert(judul: string, pesan?: string, tombol?: TombolPopup[], opsi?: Opsi) {
    const daftar: TombolPopup[] =
      tombol && tombol.length ? tombol : [{ text: "OK" }];
    if (!kirim) {
      popup.alert(judul, pesan, daftar); // cadangan kalau PopupHost belum terpasang
      return;
    }
    kirim({
      judul,
      pesan,
      tombol: daftar,
      jenis: opsi?.jenis ?? tebakJenis(judul, daftar),
      ikon: opsi?.ikon,
    });
  },
};

export function PopupHost() {
  const [antrean, setAntrean] = useState<Item[]>([]);
  const anim = useRef(new Animated.Value(0)).current;
  const sedangTutup = useRef(false);
  const aktif = antrean[0];

  useEffect(() => {
    kirim = (item) => setAntrean((q) => [...q, { ...item, id: ++hitung }]);
    return () => {
      kirim = null;
    };
  }, []);

  useEffect(() => {
    if (!aktif) return;
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [aktif?.id]);

  const tutup = (tombol?: TombolPopup) => {
    if (sedangTutup.current) return;
    sedangTutup.current = true;
    Animated.timing(anim, {
      toValue: 0,
      duration: 140,
      useNativeDriver: true,
    }).start(() => {
      setAntrean((q) => q.slice(1));
      sedangTutup.current = false;
      tombol?.onPress?.(); // dijalankan setelah popup benar-benar tertutup
    });
  };

  if (!aktif) return null;

  const p = PALET[aktif.jenis];
  const batal = aktif.tombol.filter((t) => t.style === "cancel");
  const lain = aktif.tombol.filter((t) => t.style !== "cancel");
  const berdampingan = aktif.tombol.length === 2;
  const urutan = berdampingan ? [...batal, ...lain] : [...lain, ...batal];

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => tutup(batal[0])}
    >
      <Animated.View style={[styles.overlay, { opacity: anim }]}>
        <Animated.View
          style={[
            styles.kartu,
            {
              transform: [
                {
                  scale: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.92, 1],
                  }),
                },
                {
                  translateY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.cincin, { backgroundColor: p.lembut }]}>
            <View style={[styles.lingkaran, { backgroundColor: p.aksen }]}>
              <Ionicons
                name={aktif.ikon ?? p.ikon}
                size={28}
                color={colors.white}
              />
            </View>
          </View>

          <Text style={styles.judul}>{aktif.judul}</Text>
          {aktif.pesan ? <Text style={styles.pesan}>{aktif.pesan}</Text> : null}

          <View style={berdampingan ? styles.aksiBaris : styles.aksiKolom}>
            {urutan.map((t, i) => {
              const outline = t.style === "cancel";
              const warna =
                t.style === "destructive" ? colors.dangerDark : p.tombol;
              return (
                <Pressable
                  key={`${t.text}-${i}`}
                  accessibilityRole="button"
                  onPress={() => tutup(t)}
                  style={({ pressed }) => [
                    styles.tombol,
                    berdampingan && { flex: 1 },
                    outline
                      ? {
                          backgroundColor: colors.white,
                          borderWidth: 1,
                          borderColor: colors.borderStrong,
                        }
                      : { backgroundColor: warna },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text
                    style={[
                      styles.tombolText,
                      { color: outline ? colors.textSoft : colors.white },
                    ]}
                  >
                    {t.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  kartu: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: colors.white,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 14,
  },
  cincin: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  lingkaran: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  judul: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textStrong,
    textAlign: "center",
  },
  pesan: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    textAlign: "center",
    marginTop: 8,
  },
  aksiBaris: { flexDirection: "row", gap: 10, width: "100%", marginTop: 22 },
  aksiKolom: { gap: 10, width: "100%", marginTop: 22 },
  tombol: {
    height: 46,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  tombolText: { fontSize: 14, fontWeight: "700" },
});
