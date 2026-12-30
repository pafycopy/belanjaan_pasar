import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { KAPASITAS_KERANJANG_KG } from "@/data/keranjang";
import { TEKS } from "@/data/teks";
import { colors, radius, spacing } from "@/theme";
import { formatKg } from "@/utils/keranjang";
import { useAturanBerat } from "@/services/kapasitasservice";
import { formatHarga } from "@/utils/produk";

type Props = {
  beratGram: number;
  kapasitasKg?: number;
  melayang?: boolean;
};

export default function KapasitasBerat({
  beratGram,
  kapasitasKg = KAPASITAS_KERANJANG_KG,
  melayang,
}: Props) {
  const T = TEKS.keranjang.kapasitas;
  const aturan = useAturanBerat();
  const beratKg = beratGram / 1000;
  const persen = Math.min(beratKg / kapasitasKg, 1);
  const sisaKg = Math.max(kapasitasKg - beratKg, 0);
  const penuh = beratKg >= kapasitasKg;
  const berdenyut = persen >= 0.8;

  const warna = penuh
    ? colors.danger
    : persen >= 0.8
      ? colors.orange
      : colors.primary;
  const latar = penuh
    ? colors.dangerSoft
    : persen >= 0.8
      ? colors.goldSoft
      : colors.primarySoft;

  const isi = useRef(new Animated.Value(persen)).current;
  const denyut = useRef(new Animated.Value(0)).current;
  const getar = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(isi, {
      toValue: persen,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [persen, isi]);

  useEffect(() => {
    if (!berdenyut) {
      denyut.setValue(0);
      return;
    }
    const durasi = penuh ? 450 : 1100;
    const putar = Animated.loop(
      Animated.sequence([
        Animated.timing(denyut, {
          toValue: 1,
          duration: durasi,
          useNativeDriver: true,
        }),
        Animated.timing(denyut, {
          toValue: 0,
          duration: durasi,
          useNativeDriver: true,
        }),
      ]),
    );
    putar.start();
    return () => putar.stop();
  }, [berdenyut, penuh, denyut]);

  // Getar sekali saat baru penuh
  useEffect(() => {
    if (!penuh) return;
    Animated.sequence(
      [8, -8, 6, -6, 3, 0].map((x) =>
        Animated.timing(getar, {
          toValue: x,
          duration: 55,
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [penuh, getar]);

  return (
    <View style={[styles.wrap, melayang && styles.melayang]}>
      <Text style={styles.judul}>{T.judul}</Text>
      <Text style={styles.keterangan}>{T.keterangan(kapasitasKg)}</Text>

      <View style={styles.nilaiBaris}>
        <Text style={styles.nilai}>{T.terpakai(formatKg(beratKg))}</Text>
        <Text style={styles.nilai}>{T.maks(kapasitasKg)}</Text>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.progress,
            {
              backgroundColor: warna,
              width: isi.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>

      <View style={styles.statusBaris}>
        <Animated.View style={{ transform: [{ translateX: getar }] }}>
          <Animated.View
            style={[
              styles.status,
              {
                backgroundColor: latar,
                transform: [
                  {
                    scale: denyut.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.05],
                    }),
                  },
                ],
              },
            ]}
          >
            <Ionicons
              name={penuh ? "alert-circle" : "checkmark-circle"}
              size={15}
              color={warna}
            />
            <Text style={[styles.statusText, { color: warna }]}>
              {penuh ? T.penuh : T.tersedia}
            </Text>
          </Animated.View>
        </Animated.View>
        <Text style={styles.sisa}>
          {beratKg > kapasitasKg
            ? T.lebih(formatKg(beratKg - kapasitasKg))
            : T.sisa(formatKg(sisaKg))}
        </Text>
      </View>
      {aturan ? (
        <Text style={styles.keterangan}>
          Di atas {aturan.normalKg} kg, ongkir antar bertambah{" "}
          {formatHarga(aturan.biayaBlok)} per {aturan.blokKg} kg (kelebihan
          sebagian tetap dihitung penuh).
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.sm,
  },
  melayang: { borderBottomWidth: 0 },
  judul: { fontSize: 15, fontWeight: "700", color: colors.text },
  nilaiBaris: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  nilai: { fontSize: 12, fontWeight: "500", color: colors.text },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoftStrong,
    overflow: "hidden",
    marginTop: spacing.sm,
  },
  progress: { height: "100%", borderRadius: radius.pill },
  statusBaris: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  statusText: { fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  sisa: { fontSize: 12, color: colors.textSoft },
  keterangan: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 5,
  },
});
