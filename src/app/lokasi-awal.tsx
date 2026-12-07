import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "@/theme";
import { BATAS_JARAK_KM, PASAR } from "@/data/pasar";
import { useAlamat } from "@/context/alamat";
import { usePinpoint } from "@/hooks/usepinpoint";
import { dalamJangkauan, formatKm, hitungJarakKm } from "@/utils/jarak";
import Button from "@/components/ui/button";
import PinMarker from "@/components/alamat/pinmarker";
import RoundIconButton from "@/components/ui/roundiconbutton";

type Params = { lanjut?: string; nama?: string; email?: string; telepon?: string };

const TITIK_PASAR = { latitude: PASAR.latitude, longitude: PASAR.longitude };

// Langkah pertama login / daftar: tentukan alamat di peta. Hanya yang berada
// dalam BATAS_JARAK_KM dari pasar yang boleh lanjut.
export default function LokasiAwal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lanjut, nama = "", telepon = "" } = useLocalSearchParams<Params>();
  const mapRef = useRef<MapView>(null);
  const { terpilih } = useAlamat();
  // Login: mulai dari alamat yang sedang dipakai. Daftar / belum punya alamat: mulai dari pasar.
  const [titikMulai] = useState(() =>
    lanjut === "login" && terpilih
      ? { latitude: terpilih.latitude, longitude: terpilih.longitude }
      : TITIK_PASAR
  );

  const peta = usePinpoint({
    mapRef,
    existing: undefined,
    titikPencarian: titikMulai,
    bukaDiGps: false,
  });

  const jarak = hitungJarakKm(peta.titik, PASAR);
  const diDalam = dalamJangkauan(jarak);

  const konfirmasi = () => {
    if (!diDalam) return;
    // Lengkapi detail alamat; setelah disimpan akun aktif dan langsung ke beranda.
    // Login dengan alamat tersimpan: ubah alamat itu (tidak menambah alamat baru tiap login)
    const ubahId = lanjut === "login" && terpilih ? { id: terpilih.id } : {};
    router.push({
      pathname: "/alamat/detail" as const,
      params: { ...peta.paramsLanjut(), ...ubahId, awal: "1", nama, telepon },
    });
  };

  return (
    <View style={s.screen}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...titikMulai, latitudeDelta: 0.2, longitudeDelta: 0.2 }}
        onRegionChangeComplete={peta.onRegionChangeComplete}
        showsUserLocation={peta.adaIzin}
        showsMyLocationButton={false}
        toolbarEnabled={false}
      >
        <Circle
          center={TITIK_PASAR}
          radius={BATAS_JARAK_KM * 1000}
          strokeColor={colors.primary}
          fillColor="rgba(46,158,68,0.12)"
          strokeWidth={2}
        />
        <Marker coordinate={TITIK_PASAR} title={PASAR.nama} pinColor="orange" />
      </MapView>

      <PinMarker />

      <Pressable
        onPress={() => router.back()}
        style={[s.back, { top: insets.top + 8 }]}
        hitSlop={10}
      >
        <Ionicons name="arrow-back" size={20} color="#263247" />
      </Pressable>

      <RoundIconButton
        icon="locate"
        loading={peta.mencariGps}
        onPress={peta.pakaiLokasiSaya}
        style={[s.lokasiSaya, { top: insets.top + 8 }]}
      />

      <View style={[s.sheet, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={s.judul}>Tentukan alamat pengantaranmu</Text>
        <Text style={s.alamat} numberOfLines={2}>
          {peta.mencari ? "Mencari alamat..." : peta.teksLokasi}
        </Text>

        <View style={[s.jarak, diDalam ? s.jarakOk : s.jarakGagal]}>
          <Ionicons
            name={diDalam ? "checkmark-circle" : "close-circle"}
            size={18}
            color={diDalam ? colors.primary : colors.danger}
          />
          <Text style={[s.jarakTeks, { color: diDalam ? colors.dark : colors.danger }]}>
            {diDalam
              ? `${formatKm(jarak)} km dari ${PASAR.nama} • dalam jangkauan`
              : `Lokasi Anda berada di luar jangkauan kami (${formatKm(jarak)} km dari ${PASAR.nama}, maks. ${formatKm(BATAS_JARAK_KM)} km)`}
          </Text>
        </View>

        <Button
          label={diDalam ? "Konfirmasi Lokasi" : "Lokasi Terlalu Jauh"}
          onPress={konfirmasi}
          disabled={!diDalam || peta.mencari}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  back: {
    position: "absolute", left: 14, width: 42, height: 42, borderRadius: 21,
    backgroundColor: "white", alignItems: "center", justifyContent: "center", elevation: 4,
  },
  lokasiSaya: { position: "absolute", right: 14 },
  sheet: {
    position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: 10, elevation: 8,
  },
  judul: { fontSize: 15, fontWeight: "800", color: colors.text },
  alamat: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  jarak: { flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: radius.md },
  jarakOk: { backgroundColor: colors.primarySoft },
  jarakGagal: { backgroundColor: colors.dangerSoft },
  jarakTeks: { flex: 1, fontSize: 12, fontWeight: "700", lineHeight: 17 },
});
