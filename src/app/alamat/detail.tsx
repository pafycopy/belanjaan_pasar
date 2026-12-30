import ConfirmDialog from "@/components/alamat/confirmdialog";
import PatokanCard from "@/components/alamat/patokancard";
import PetaMini from "@/components/alamat/petamini";
import PasarSheet from "@/components/alamat/pasarsheet";
import { useCekPasar } from "@/hooks/usecekpasar";
import WilayahSheet from "@/components/alamat/wilayahsheet";
import Button from "@/components/ui/button";
import ChipGroup from "@/components/ui/chipgroup";
import FooterBar from "@/components/ui/footerbar";
import FormField from "@/components/ui/formfield";
import PickerRow from "@/components/ui/pickerrow";
import ScreenState from "@/components/ui/screenstate";
import TextField from "@/components/ui/textfield";
import { Alamat, useAlamat } from "@/context/alamat";
import { useProfil } from "@/context/profil";
import { useSesi } from "@/context/sesi";
import {
  ATURAN_FORM,
  ATURAN_KATEGORI_KUSTOM,
  FIELD_ALAMAT,
  KunciForm,
} from "@/data/formalamat";
import { KATEGORI_ALAMAT, KATEGORI_LAINNYA } from "@/data/kategorialamat";
import { TEKS } from "@/data/teks";
import { useForm } from "@/hooks/useform";
import { ApiError } from "@/services/api";
import { parseKoordinat } from "@/services/lokasi";
import { cekLokasi, HasilCekLokasi } from "@/services/lokasiservice";
import { colors, spacing } from "@/theme";
import {
  kategoriIdAwal,
  keAlamatInput,
  nilaiAwalForm,
  ringkasanWilayah,
} from "@/utils/alamat";
import { formatKm } from "@/utils/jarak";
import { keBeranda } from "@/utils/navigasi";
import { cekField } from "@/utils/validasi";
import { popup } from "@/components/ui/popup";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ComponentRef, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

type Params = {
  id?: string;
  lat?: string;
  lng?: string;
  jalan?: string;
  kelurahan?: string;
  wilayah?: string;
  kota?: string;
  kodePos?: string;
  awal?: string; // "1" = dibuka dari alur login/daftar
  nama?: string; // nama dari pendaftaran, mengisi nama penerima
  telepon?: string; // nomor dari pendaftaran
  pasarId?: string; // pasar pilihan dari layar cek lokasi
  pasarNama?: string;
  jarakKm?: string;
};

// Pilihan chip = kategori dari data + "Lainnya"
const PILIHAN_KATEGORI = [...KATEGORI_ALAMAT, KATEGORI_LAINNYA];

/* ---------- pembungkus: tunggu data siap ---------- */

export default function DetailPenerima() {
  const { id, lat, lng } = useLocalSearchParams<Params>();
  const { daftar, memuat } = useAlamat();

  if (memuat) return <ScreenState loading />;

  const existing = id ? daftar.find((a) => a.id === id) : undefined;
  const titik = parseKoordinat(lat, lng);

  if ((id && !existing) || !titik)
    return <ScreenState message={TEKS.detail.titikBelumDipilih} />;

  return (
    <Form
      existing={existing}
      latitude={titik.latitude}
      longitude={titik.longitude}
    />
  );
}

/* ---------- form ---------- */

function Form({
  existing,
  latitude,
  longitude,
}: {
  existing?: Alamat;
  latitude: number;
  longitude: number;
}) {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const { simpan, hapus } = useAlamat();
  const { profil, simpan: simpanProfil } = useProfil();
  const { setMasuk } = useSesi();

  // Isian awal: hasil geocode dari pinpoint > data alamat lama > kosong
  const awal = params.awal === "1";
  const nilaiAwal = nilaiAwalForm(existing, params);
  if (!existing && params.nama && !nilaiAwal.namaPenerima)
    nilaiAwal.namaPenerima = params.nama;
  const form = useForm<KunciForm>(nilaiAwal, ATURAN_FORM);
  const { nilai, errors } = form;

  const [kategoriId, setKategoriId] = useState(kategoriIdAwal(existing));
  const [sheetTerbuka, setSheetTerbuka] = useState(false);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pasarTerbuka, setPasarTerbuka] = useState(false);

  // Pasar yang melayani titik ini: pilihan dari peta > pasar alamat tersimpan > yang terdekat
  const cek = useCekPasar(
    { latitude, longitude },
    {
      pilihanAwal: params.pasarId ? Number(params.pasarId) : existing?.pasarId,
      terdekatBilaBelumPilih: true,
    },
  );
  const banyakPasar = (cek.hasil?.pasar.length ?? 0) > 1;

  // Ganti pasar: beri peringatan dulu karena jarak, barang, dan harga bisa berbeda
  const pilihPasar = (p: { id: number; nama: string }) => {
    setPasarTerbuka(false);
    if (p.id === cek.pasarId) return;
    popup.alert(
      "Ganti pasar?",
      `Jarak, barang, dan harga di ${p.nama} dapat berbeda dengan ${cek.dipilih?.nama ?? "pasar sebelumnya"}.`,
      [
        { text: "Batal", style: "cancel" },
        { text: "Ya, Ganti", onPress: () => cek.setPasarId(p.id) },
      ],
      { jenis: "peringatan" },
    );
  };

  // Keyboard: form menyusut setinggi keyboard, dan patokan (paling bawah) digulir sampai terlihat
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const layarRef = useRef<ComponentRef<typeof View>>(null);
  const patokanAktif = useRef(false);
  const [jarakAtas, setJarakAtas] = useState(0); // tinggi header di atas layar ini
  const [keyboardTampil, setKeyboardTampil] = useState(false);

  const gulirKePatokan = () => {
    if (patokanAktif.current) scrollRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    const tampil = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardTampil(true),
    );
    const tutup = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardTampil(false),
    );
    return () => {
      tampil.remove();
      tutup.remove();
    };
  }, []);

  const pakaiKustom = kategoriId === KATEGORI_LAINNYA.id;

  const { jalan, kelurahan, wilayah, kota, kodePos } = params;
  useEffect(() => {
    const dariPeta: Partial<Record<KunciForm, string>> = {};
    if (jalan) dariPeta.jalan = jalan;
    if (kelurahan) dariPeta.kelurahan = kelurahan;
    if (wilayah) dariPeta.wilayah = wilayah;
    if (kota) dariPeta.kota = kota;
    if (kodePos) dariPeta.kodePos = kodePos;
    if (Object.keys(dariPeta).length > 0) form.ubahBanyak(dariPeta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jalan, kelurahan, wilayah, kota, kodePos]);

  // Buka layar peta di titik yang sedang dipakai; hasilnya kembali ke formulir ini
  const keUbahTitik = () =>
    router.push({
      pathname: "/alamat/pinpoint",
      params: {
        ...(existing ? { id: existing.id } : {}),
        lat: String(latitude),
        lng: String(longitude),
        dariDetail: "1",
        ...(cek.pasarId != null ? { pasarId: String(cek.pasarId) } : {}),
      },
    });

  const onSimpan = async () => {
    // Label kustom hanya divalidasi bila "Lainnya" dipilih
    const errKustom = pakaiKustom
      ? cekField(nilai.kategoriKustom, ATURAN_KATEGORI_KUSTOM)
      : null;
    if (!form.validasi(errKustom ? { kategoriKustom: errKustom } : undefined))
      return;

    setMenyimpan(true);
    try {
      // Jangkauan ditentukan backend (jarak tempuh), bukan dihitung di app
      let hasilCek: HasilCekLokasi;
      try {
        hasilCek = await cekLokasi({ latitude, longitude });
      } catch {
        popup.alert(
          "Gagal memeriksa lokasi",
          "Periksa koneksi internet lalu coba lagi.",
        );
        return;
      }
      if (!hasilCek.dalamJangkauan) {
        popup.alert(
          "Lokasi Anda berada di luar jangkauan kami",
          `Layanan kami hanya sampai ${formatKm(hasilCek.batasKm)} km jarak tempuh dari pasar. Pindahkan titik ke lokasi yang lebih dekat.`,
        );
        return;
      }

      // Pasar: pilihan di dropdown bila masih berlaku, lalu yang tersimpan di alamat ini,
      // lalu satu-satunya pasar, terakhir yang terdekat.
      const pasar =
        hasilCek.pasar.find((p) => p.id === cek.pasarId) ??
        hasilCek.pasar.find((p) => p.id === existing?.pasarId) ??
        hasilCek.pasar.find((p) => p.id === hasilCek.pasarOtomatisId) ??
        hasilCek.pasar[0];

      await simpan(
        keAlamatInput({
          nilai,
          kategoriId,
          latitude,
          longitude,
          jarakKm: pasar.jarakKm,
          pasarId: pasar.id,
        }),
        existing?.id,
      );
      if (awal) {
        // Alur login/daftar selesai: pendaftar baru disimpan profilnya, lalu sesi aktif
        if (params.nama && params.telepon) {
          await simpanProfil({
            nama: params.nama,
            telepon: params.telepon,
            fotoUri: profil.fotoUri,
          });
        }
        await setMasuk(true);
        keBeranda(router);
      } else router.dismissTo("/alamat"); // kembali ke daftar (melewati layar pinpoint)
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 422)
      ) {
        popup.alert(TEKS.peringatan.gagalSimpan.judul, error.message);
      } else {
        popup.alert(
          TEKS.peringatan.gagalSimpan.judul,
          TEKS.peringatan.gagalSimpan.pesan,
        );
      }
    } finally {
      setMenyimpan(false);
    }
  };
  const onHapus = () => {
    if (!existing) return;
    hapus(existing.id);
    setKonfirmasiHapus(false);
    router.dismissTo("/alamat");
  };

  return (
    <View
      ref={layarRef}
      style={styles.screen}
      onLayout={() =>
        layarRef.current?.measureInWindow((_x, y) => setJarakAtas(y))
      }
    >
    <KeyboardAvoidingView
      style={styles.screen}
      behavior="padding"
      keyboardVerticalOffset={jarakAtas}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        // Dipanggil saat area menyusut karena keyboard, dan saat kotak patokan bertambah tinggi
        onLayout={gulirKePatokan}
        onContentSizeChange={gulirKePatokan}
      >
        <FormField label={TEKS.detail.labelTitik}>
          <PetaMini
            latitude={latitude}
            longitude={longitude}
            onPress={keUbahTitik}
          />
        </FormField>

        <FormField label="Pasar yang Melayani" error={cek.galat ?? undefined}>
          <PickerRow
            icon="storefront-outline"
            title={
              cek.dipilih
                ? cek.dipilih.nama
                : cek.memeriksa
                  ? "Memeriksa pasar..."
                  : undefined
            }
            subtitle={
              cek.dipilih
                ? `${formatKm(cek.dipilih.jarakKm)} km jarak tempuh${
                    cek.dipilih.durasiMenit ? ` • ±${cek.dipilih.durasiMenit} menit` : ""
                  }${banyakPasar ? " • ketuk untuk ganti" : ""}`
                : undefined
            }
            placeholder={
              cek.hasil && !cek.hasil.dalamJangkauan
                ? "Titik di luar jangkauan, pindahkan pin"
                : "Pasar belum tersedia"
            }
            invalid={!!cek.hasil && !cek.hasil.dalamJangkauan}
            onPress={() => {
              if (banyakPasar) setPasarTerbuka(true);
            }}
          />
        </FormField>

        <FormField label={TEKS.detail.labelKategori} wajib>
          <ChipGroup
            items={PILIHAN_KATEGORI}
            selectedId={kategoriId}
            onSelect={setKategoriId}
          />
        </FormField>
        {pakaiKustom ? (
          <TextField
            field={{ ...FIELD_ALAMAT.kategoriKustom, label: "" }}
            value={nilai.kategoriKustom}
            onChangeText={(v) => form.ubah("kategoriKustom", v)}
            error={errors.kategoriKustom}
            style={styles.rapat}
          />
        ) : null}

        <TextField
          field={FIELD_ALAMAT.namaPenerima}
          value={nilai.namaPenerima}
          onChangeText={(v) => form.ubah("namaPenerima", v)}
          error={errors.namaPenerima}
        />

        <TextField
          field={FIELD_ALAMAT.noHp}
          value={nilai.noHp}
          onChangeText={(v) => form.ubah("noHp", v.replace(/[^\d+]/g, ""))}
          error={errors.noHp}
        />

        <TextField
          field={FIELD_ALAMAT.jalan}
          value={nilai.jalan}
          onChangeText={(v) => form.ubah("jalan", v)}
          error={errors.jalan}
        />

        <TextField
          field={FIELD_ALAMAT.kelurahan}
          value={nilai.kelurahan}
          onChangeText={(v) => form.ubah("kelurahan", v)}
          error={errors.kelurahan}
        />

        <FormField
          label={TEKS.detail.labelWilayah}
          wajib
          error={errors.wilayah ?? errors.kota}
        >
          <PickerRow
            icon="map-outline"
            title={nilai.wilayah}
            subtitle={ringkasanWilayah(nilai.kota, nilai.kodePos)}
            placeholder={TEKS.detail.pilihWilayah}
            invalid={!!(errors.wilayah || errors.kota)}
            onPress={() => setSheetTerbuka(true)}
          />
        </FormField>

        <PatokanCard
          field={FIELD_ALAMAT.patokan}
          value={nilai.patokan}
          onChangeText={(v) => form.ubah("patokan", v)}
          onFocus={() => {
            patokanAktif.current = true;
            gulirKePatokan(); // keyboard mungkin sudah terbuka
          }}
          onBlur={() => {
            patokanAktif.current = false;
          }}
        />
      </ScrollView>

      {/* Disembunyikan saat mengetik supaya ruang form lebih luas */}
      {keyboardTampil ? null : (
        <FooterBar>
          <Button
            label={TEKS.detail.simpan}
            onPress={onSimpan}
            loading={menyimpan}
          />
          {existing ? (
            <Button
              label={TEKS.detail.hapusAlamat}
              variant="outline"
              size="md"
              onPress={() => setKonfirmasiHapus(true)}
            />
          ) : null}
        </FooterBar>
      )}

      {sheetTerbuka ? (
        <WilayahSheet
          awal={{
            wilayah: nilai.wilayah,
            kota: nilai.kota,
            kodePos: nilai.kodePos,
          }}
          onSimpan={(data) => {
            form.ubahBanyak(data);
            setSheetTerbuka(false);
          }}
          onTutup={() => setSheetTerbuka(false)}
        />
      ) : null}

      {pasarTerbuka && cek.hasil ? (
        <PasarSheet
          pasar={cek.hasil.pasar}
          terpilihId={cek.pasarId}
          onPilih={pilihPasar}
          onTutup={() => setPasarTerbuka(false)}
        />
      ) : null}

      <ConfirmDialog
        visible={konfirmasiHapus}
        title={TEKS.dialogHapus.judul}
        message={TEKS.dialogHapus.pesan}
        confirmLabel={TEKS.hapus}
        cancelLabel={TEKS.batal}
        onConfirm={onHapus}
        onCancel={() => setKonfirmasiHapus(false)}
      />
    </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  rapat: { marginTop: 10 },
});
