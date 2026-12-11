import { useRef } from "react";
import { StyleSheet, View } from "react-native";
import { Mapbox } from "@/services/mapbox";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors } from "@/theme";
import { Alamat, useAlamat } from "@/context/alamat";
import { usePinpoint } from "@/hooks/usepinpoint";
import { parseKoordinat } from "@/services/lokasi";
import { TEKS } from "@/data/teks";
import ScreenState from "@/components/ui/screenstate";
import RoundIconButton from "@/components/ui/roundiconbutton";
import PinMarker from "@/components/alamat/pinmarker";
import PinCard from "@/components/alamat/pincard";
import PanelPasar, { labelKonfirmasi } from "@/components/alamat/panelpasar";
import { useCekPasar } from "@/hooks/usecekpasar";
import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Params = {
  id?: string;
  gps?: string;
  lat?: string;
  lng?: string;
  dariDetail?: string;
  pasarId?: string; // pasar yang sedang dipilih di formulir (dipertahankan bila masih melayani)
};

/* ---------- pembungkus: tunggu data siap ---------- */

export default function Pinpoint() {
  const { id } = useLocalSearchParams<Params>();
  const { daftar, memuat } = useAlamat();

  if (memuat) return <ScreenState loading />;

  const existing = id ? daftar.find((a) => a.id === id) : undefined;
  if (id && !existing)
    return <ScreenState message={TEKS.alamatTidakDitemukan} />;

  return <Peta existing={existing} />;
}

/* ---------- peta dengan pin di tengah ---------- */

function Peta({ existing }: { existing?: Alamat }) {
  const router = useRouter();
  const { gps, lat, lng, dariDetail, pasarId } = useLocalSearchParams<Params>();

  const cameraRef = useRef<Mapbox.Camera>(null);
  const peta = usePinpoint({
    cameraRef,
    existing,
    titikPencarian: parseKoordinat(lat, lng),
    bukaDiGps: gps === "1",
  });

  // Cek pasar & jangkauan setiap pin berhenti digeser (sama seperti layar lokasi-awal)
  const cek = useCekPasar(peta.titik, {
    pilihanAwal: pasarId ? Number(pasarId) : existing?.pasarId,
  });

  return (
    <View style={styles.screen}>
      <Mapbox.MapView
        style={StyleSheet.absoluteFill}
        styleURL={Mapbox.StyleURL.Street}
        onMapIdle={peta.onMapIdle}
        compassEnabled={false}
        scaleBarEnabled={false}
        logoPosition={{ top: 14, left: 14 }}
        attributionPosition={{ top: 14, left: 96 }}
      >
        <Mapbox.Camera ref={cameraRef} defaultSettings={peta.kameraAwal} />
        {peta.adaIzin && <Mapbox.LocationPuck puckBearingEnabled={false} />}

        {cek.hasil?.pasar.map((p) => (
          <Mapbox.MarkerView
            key={p.id}
            id={`pasar-${p.id}`}
            coordinate={[p.longitude, p.latitude]}
            anchor={{ x: 0.5, y: 1 }}
          >
            <Pressable onPress={() => cek.setPasarId(p.id)} hitSlop={8}>
              <View style={[styles.pasarPin, p.id === cek.pasarId && styles.pasarPinAktif]}>
                <Ionicons name="storefront" size={16} color="white" />
              </View>
            </Pressable>
          </Mapbox.MarkerView>
        ))}
      </Mapbox.MapView>

      <PinMarker />

      <PinCard
        teks={peta.teksLokasi}
        mencari={peta.mencari}
        aksiMengambang={
          <RoundIconButton
            icon="locate"
            loading={peta.mencariGps}
            onPress={peta.pakaiLokasiSaya}
          />
        }
        labelKonfirmasi={labelKonfirmasi(cek, peta.mencari, "Konfirmasi Lokasi")}
        konfirmasiNonaktif={!cek.bisaLanjut}
        onKonfirmasi={() => {
          // Di luar jangkauan / pasar belum dipilih: alamat tidak boleh ditambahkan
          if (!cek.dipilih || !cek.bisaLanjut) return;
          const tujuan = {
            pathname: "/alamat/detail" as const,
            params: {
              ...peta.paramsLanjut(),
              pasarId: String(cek.dipilih.id),
              pasarNama: cek.dipilih.nama,
              jarakKm: String(cek.dipilih.jarakKm),
            },
          };
          // Dari formulir: kembali ke formulir yang sama (isian lain tidak hilang)
          if (dariDetail === "1") router.dismissTo(tujuan);
          else router.push(tujuan);
        }}
      >
        <PanelPasar cek={cek} />
      </PinCard>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  pasarPin: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: "#F59E0B",
    alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "white",
  },
  pasarPinAktif: { backgroundColor: colors.primary },
});
