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

type Params = {
  id?: string;
  gps?: string;
  lat?: string;
  lng?: string;
  dariDetail?: string;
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
  const { gps, lat, lng, dariDetail } = useLocalSearchParams<Params>();

  const cameraRef = useRef<Mapbox.Camera>(null);
  const peta = usePinpoint({
    cameraRef,
    existing,
    titikPencarian: parseKoordinat(lat, lng),
    bukaDiGps: gps === "1",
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
      </Mapbox.MapView>

      {/* sisanya (PinMarker, RoundIconButton, PinCard) tetap sama */}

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
        onKonfirmasi={() => {
          const tujuan = {
            pathname: "/alamat/detail" as const,
            params: peta.paramsLanjut(),
          };
          // Dari formulir: kembali ke formulir yang sama (isian lain tidak hilang)
          if (dariDetail === "1") router.dismissTo(tujuan);
          else router.push(tujuan);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
});
