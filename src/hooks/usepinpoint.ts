import { TEKS } from "@/data/teks";
import {
    alamatDariKoordinat,
    ambilPosisiSaya,
    HasilGeocode,
    Koordinat,
    KOORDINAT_DEFAULT,
    pastikanIzinLokasi,
    samaTempat,
    ZOOM_LEVEL,
} from "@/services/lokasi";
import { Alamat } from "@/types/alamat";
import type Mapbox from "@rnmapbox/maps";
import type { MapState } from "@rnmapbox/maps";
import { RefObject, useEffect, useRef, useState } from "react";
import { popup } from "@/components/ui/popup";

type Opsi = {
  cameraRef: RefObject<Mapbox.Camera | null>; // ref kamera dimiliki layar, hook hanya menggerakkannya
  existing?: Alamat; // mode ubah
  titikPencarian: Koordinat | null; // titik dari kotak cari (jika ada)
  bukaDiGps: boolean; // dibuka lewat tombol "Lokasi Saya"
};

/**
 * Seluruh logika layar peta (izin, GPS, geocode, titik pin) dipisah dari tampilan.
 * Layar cukup merender nilai yang dikembalikan hook ini.
 */
export function usePinpoint({
  cameraRef,
  existing,
  titikPencarian,
  bukaDiGps,
}: Opsi) {
  const urutanGeocode = useRef(0);

  // Titik awal: titik dari pemanggil > alamat yang diubah > default (lalu digeser ke posisi user bila izin ada)
  const [kameraAwal] = useState(() => {
    const t =
      titikPencarian ??
      (existing
        ? { latitude: existing.latitude, longitude: existing.longitude }
        : KOORDINAT_DEFAULT);
    return {
      centerCoordinate: [t.longitude, t.latitude] as [number, number], // Mapbox: [lng, lat]
      zoomLevel: ZOOM_LEVEL,
    };
  });

  const [titik, setTitik] = useState<Koordinat>({
    latitude: kameraAwal.centerCoordinate[1],
    longitude: kameraAwal.centerCoordinate[0],
  });
  const [hasil, setHasil] = useState<HasilGeocode | null>(null);
  const [mencari, setMencari] = useState(false);
  const [mencariGps, setMencariGps] = useState(false);
  const [adaIzin, setAdaIzin] = useState(false);

  const peringatanLokasi = () =>
    popup.alert(
      TEKS.peringatan.lokasiTidakTersedia.judul,
      TEKS.peringatan.lokasiTidakTersedia.pesan,
    );

  const geserKe = (c: Koordinat) => {
    cameraRef.current?.setCamera({
      centerCoordinate: [c.longitude, c.latitude],
      zoomLevel: ZOOM_LEVEL,
      animationDuration: 400,
    });
  };

  // Saat layar dibuka: minta izin lokasi, lalu buka peta di posisi user bila perlu
  useEffect(() => {
    let aktif = true;
    (async () => {
      const izin = await pastikanIzinLokasi();
      if (!aktif) return;
      setAdaIzin(izin);
      if (!existing && !titikPencarian) {
        const pos = await ambilPosisiSaya();
        if (!aktif) return;
        if (pos) geserKe(pos);
        else if (bukaDiGps) peringatanLokasi();
      }
    })();
    return () => {
      aktif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const perbaruiAlamat = async (c: Koordinat) => {
    const urutan = ++urutanGeocode.current;
    setMencari(true);
    const h = await alamatDariKoordinat(c);
    if (urutan !== urutanGeocode.current) return; // sudah ada permintaan yang lebih baru
    setMencari(false);
    setHasil(h);
  };

  // Pengganti onRegionChangeComplete: dipanggil saat peta berhenti bergerak
  const onMapIdle = (state: MapState) => {
    const [longitude, latitude] = state.properties.center;
    const c = { latitude, longitude };
    setTitik(c);
    // Mode ubah: selama pin masih di titik tersimpan, pakai data lama (jangan geocode ulang)
    if (existing && samaTempat(c, existing)) {
      urutanGeocode.current++;
      setMencari(false);
      setHasil(null);
      return;
    }
    void perbaruiAlamat(c);
  };

  const pakaiLokasiSaya = async () => {
    setMencariGps(true);
    const pos = await ambilPosisiSaya();
    setMencariGps(false);
    if (!pos) {
      peringatanLokasi();
      return;
    }
    setAdaIzin(true);
    geserKe(pos);
  };

  const teksLokasi = hasil?.teks
    ? hasil.teks
    : existing && samaTempat(titik, existing)
      ? [existing.jalan, existing.kelurahan, existing.wilayah]
          .filter(Boolean)
          .join(", ")
      : TEKS.pinpoint.petunjuk;

  // Params untuk layar detail (semua string, sesuai aturan route)
  const paramsLanjut = () => ({
    ...(existing ? { id: existing.id } : {}),
    lat: String(titik.latitude),
    lng: String(titik.longitude),
    ...(hasil
      ? {
          jalan: hasil.jalan,
          kelurahan: hasil.kelurahan,
          wilayah: hasil.wilayah,
          kota: hasil.kota,
          kodePos: hasil.kodePos,
        }
      : {}),
  });

  return {
    titik,
    kameraAwal,
    adaIzin,
    mencari,
    mencariGps,
    teksLokasi,
    onMapIdle,
    pakaiLokasiSaya,
    paramsLanjut,
  };
}
