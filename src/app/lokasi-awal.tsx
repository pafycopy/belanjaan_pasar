import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Mapbox } from "@/services/mapbox";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "@/theme";
import { useAlamat } from "@/context/alamat";
import { usePinpoint } from "@/hooks/usepinpoint";
import { ApiError } from "@/services/api";
import { lokasiAwalStore } from "@/services/lokasiawalstore";
import { cekLokasi, HasilCekLokasi } from "@/services/lokasiservice";
import { formatKm } from "@/utils/jarak";
import Button from "@/components/ui/button";
import PinMarker from "@/components/alamat/pinmarker";
import RoundIconButton from "@/components/ui/roundiconbutton";

// lanjut: "register" = langkah pertama daftar (lanjut ke layar daftar),
//         "login"    = setelah login (lanjut ke detail alamat). Dipakai juga sebagai cadangan
//                      bila alur OTP kehilangan data lokasi (nama/telepon ikut dibawa).
type Params = { lanjut?: string; nama?: string; telepon?: string };

// Langkah pertama login / daftar: tentukan alamat di peta. Pasar yang melayani titik itu
// ditentukan backend (jarak tempuh <= batas). Satu pasar = otomatis, lebih dari satu = customer memilih.
export default function LokasiAwal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lanjut, nama = "", telepon = "" } = useLocalSearchParams<Params>();
  const cameraRef = useRef<Mapbox.Camera>(null);
  const { terpilih } = useAlamat();

  // Login dengan alamat tersimpan: mulai dari alamat itu. Selain itu mulai dari posisi GPS.
  const [titikMulai] = useState(() =>
    lanjut === "login" && terpilih
      ? { latitude: terpilih.latitude, longitude: terpilih.longitude }
      : null,
  );

  const peta = usePinpoint({
    cameraRef,
    existing: undefined,
    titikPencarian: titikMulai,
    bukaDiGps: true,
  });

  const [hasil, setHasil] = useState<HasilCekLokasi | null>(null);
  const [memeriksa, setMemeriksa] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [pasarId, setPasarId] = useState<number | null>(null);

  // Cek ke backend setiap kali pin berhenti digeser (tunggu 0,5 detik supaya tidak spam).
  useEffect(() => {
    const pembatal = new AbortController();
    setMemeriksa(true);
    setGalat(null);

    const timer = setTimeout(() => {
      cekLokasi(peta.titik, pembatal.signal)
        .then((h) => {
          setHasil(h);
          // Satu pasar: otomatis. Lebih dari satu: pertahankan pilihan lama bila masih berlaku.
          setPasarId(
            (lama) =>
              h.pasarOtomatisId ??
              (h.pasar.some((p) => p.id === lama) ? lama : null),
          );
        })
        .catch((error: unknown) => {
          if (pembatal.signal.aborted) return;
          setHasil(null);
          setPasarId(null);
          setGalat(
            error instanceof ApiError
              ? error.message
              : "Lokasi belum bisa diperiksa.",
          );
        })
        .finally(() => {
          if (!pembatal.signal.aborted) setMemeriksa(false);
        });
    }, 500);

    return () => {
      clearTimeout(timer);
      pembatal.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peta.titik.latitude, peta.titik.longitude]);

  const dipilih = hasil?.pasar.find((p) => p.id === pasarId) ?? null;
  const bisaLanjut = !!dipilih && !memeriksa && !peta.mencari;

  const labelTombol = memeriksa
    ? "Memeriksa lokasi..."
    : !hasil
      ? "Lokasi Belum Bisa Diperiksa"
      : !hasil.dalamJangkauan
        ? "Lokasi Terlalu Jauh"
        : !dipilih
          ? "Pilih Pasar Dulu"
          : "Konfirmasi Lokasi";

  const konfirmasi = () => {
    if (!dipilih) return;
    // Paket data untuk layar detail alamat (semua string, sesuai aturan route)
    const draft = {
      ...peta.paramsLanjut(),
      pasarId: String(dipilih.id),
      pasarNama: dipilih.nama,
      jarakKm: String(dipilih.jarakKm),
    };

    if (lanjut === "register") {
      // Daftar: simpan dulu, dipakai lagi setelah OTP benar. Lanjut ke layar daftar.
      lokasiAwalStore.simpan(draft);
      router.push("/register");
      return;
    }

    // Login: ubah alamat tersimpan (tidak menambah alamat baru tiap login)
    const ubahId = lanjut === "login" && terpilih ? { id: terpilih.id } : {};
    router.push({
      pathname: "/alamat/detail" as const,
      params: { ...draft, ...ubahId, awal: "1", nama, telepon },
    });
  };

  return (
    <View style={s.screen}>
      <Mapbox.MapView
        style={StyleSheet.absoluteFill}
        styleURL={Mapbox.StyleURL.Street}
        onMapIdle={peta.onMapIdle}
        compassEnabled={false}
        scaleBarEnabled={false}
        // Logo & atribusi Mapbox wajib tetap terlihat, jadi digeser supaya tidak tertutup sheet bawah
        logoPosition={{ top: insets.top + 62, left: 14 }}
        attributionPosition={{ top: insets.top + 62, left: 96 }}
      >
        <Mapbox.Camera ref={cameraRef} defaultSettings={peta.kameraAwal} />

        {peta.adaIzin && <Mapbox.LocationPuck puckBearingEnabled={false} />}

        {hasil?.pasar.map((p) => (
          <Mapbox.MarkerView
            key={p.id}
            id={`pasar-${p.id}`}
            coordinate={[p.longitude, p.latitude]}
            anchor={{ x: 0.5, y: 1 }}
          >
            <Pressable onPress={() => setPasarId(p.id)} hitSlop={8}>
              <View style={[s.pasarPin, p.id === pasarId && s.pasarPinAktif]}>
                <Ionicons name="storefront" size={16} color="white" />
              </View>
            </Pressable>
          </Mapbox.MarkerView>
        ))}
      </Mapbox.MapView>

      <PinMarker />

      <Pressable
        onPress={() => router.back()}
        style={[s.back, { top: insets.top + 8 }]}
        hitSlop={10}
      >
        <Ionicons name="arrow-back" size={20} color="#263247" />
      </Pressable>

      <View style={s.dasar} pointerEvents="box-none">
        <View style={s.aksi} pointerEvents="box-none">
          <RoundIconButton
            icon="locate"
            loading={peta.mencariGps}
            onPress={peta.pakaiLokasiSaya}
          />
        </View>

        <View style={[s.sheet, { paddingBottom: insets.bottom + 14 }]}>
          <Text style={s.judul}>
            Tentukan titik alamat untuk melihat pasar terdekat
          </Text>
          <Text style={s.alamat} numberOfLines={2}>
            {peta.mencari ? "Mencari alamat..." : peta.teksLokasi}
          </Text>

          {memeriksa ? (
            <View style={[s.status, s.statusNetral]}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[s.statusTeks, { color: colors.dark }]}>
                Memeriksa pasar terdekat...
              </Text>
            </View>
          ) : galat ? (
            <View style={[s.status, s.statusGagal]}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={[s.statusTeks, { color: colors.danger }]}>
                {galat}
              </Text>
            </View>
          ) : hasil && !hasil.dalamJangkauan ? (
            <View style={[s.status, s.statusGagal]}>
              <Ionicons name="close-circle" size={18} color={colors.danger} />
              <Text style={[s.statusTeks, { color: colors.danger }]}>
                Lokasi Anda berada di luar jangkauan kami (maks.{" "}
                {formatKm(hasil.batasKm)} km jarak tempuh dari pasar terdekat)
              </Text>
            </View>
          ) : hasil && !hasil.perluPilih && dipilih ? (
            <View style={[s.status, s.statusOk]}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={colors.primary}
              />
              <Text style={[s.statusTeks, { color: colors.dark }]}>
                {dipilih.nama} • {formatKm(dipilih.jarakKm)} km jarak tempuh
                {dipilih.durasiMenit ? ` (±${dipilih.durasiMenit} menit)` : ""}
                {hasil.metode === "straight_line" ? " • perkiraan" : ""}
              </Text>
            </View>
          ) : null}

          {!memeriksa && hasil?.dalamJangkauan && hasil.perluPilih ? (
            <>
              <Text style={s.petunjukPilih}>
                Ada {hasil.pasar.length} pasar yang melayani alamat ini. Pilih
                salah satu:
              </Text>
              <ScrollView style={s.daftarPasar} nestedScrollEnabled>
                {hasil.pasar.map((p) => {
                  const aktif = p.id === pasarId;
                  return (
                    <Pressable
                      key={p.id}
                      style={[s.barisPasar, aktif && s.barisPasarAktif]}
                      onPress={() => setPasarId(p.id)}
                    >
                      <Ionicons
                        name={aktif ? "radio-button-on" : "radio-button-off"}
                        size={20}
                        color={aktif ? colors.primary : colors.muted}
                      />
                      <View style={s.infoPasar}>
                        <Text style={s.namaPasar}>{p.nama}</Text>
                        <Text style={s.detailPasar}>
                          {formatKm(p.jarakKm)} km jarak tempuh
                          {p.durasiMenit ? ` • ±${p.durasiMenit} menit` : ""}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </>
          ) : null}

          <Button
            label={labelTombol}
            onPress={konfirmasi}
            disabled={!bisaLanjut}
          />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  back: {
    position: "absolute",
    left: 14,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  dasar: { position: "absolute", left: 0, right: 0, bottom: 0 },
  aksi: { alignItems: "center", marginBottom: spacing.md },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: 10,
    elevation: 8,
  },
  judul: { fontSize: 15, fontWeight: "800", color: colors.text },
  alamat: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
  },
  statusNetral: { backgroundColor: colors.primarySoft },
  statusOk: { backgroundColor: colors.primarySoft },
  statusGagal: { backgroundColor: colors.dangerSoft },
  statusTeks: { flex: 1, fontSize: 12, fontWeight: "700", lineHeight: 17 },
  petunjukPilih: { fontSize: 12, fontWeight: "700", color: colors.text },
  daftarPasar: { maxHeight: 170 },
  barisPasar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  barisPasarAktif: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  infoPasar: { flex: 1 },
  namaPasar: { fontSize: 13, fontWeight: "800", color: colors.text },
  detailPasar: { fontSize: 12, color: colors.muted, marginTop: 2 },
  pasarPin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  pasarPinAktif: { backgroundColor: colors.primary },
});
