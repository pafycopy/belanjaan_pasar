import { Alamat, AlamatInput } from "@/types/alamat";
import {
  ambilJson,
  hapusJson,
  kirimJson,
  tambalJson,
  ubahJson,
} from "@/services/api";

/**
 * Kontrak akses data alamat. Context dan layar hanya bicara ke interface ini.
 * Alamat disimpan di server (per akun customer), jadi ikut pindah bila login di HP lain.
 */
export interface AlamatRepository {
  ambilSemua(): Promise<Alamat[]>;
  buat(data: AlamatInput): Promise<Alamat>;
  perbarui(id: string, data: AlamatInput): Promise<Alamat>;
  hapus(id: string): Promise<void>;
  jadikanUtama(id: string): Promise<Alamat>;
}

// Bentuk data dari backend (AddressResource)
type AlamatApi = {
  address_id: number;
  label: string;
  recipient_name: string;
  recipient_phone: string | null;
  street_address: string | null;
  kelurahan: string | null;
  kecamatan: string | null;
  city: string | null;
  postal_code: string | null;
  landmark: string | null;
  full_address: string;
  latitude: number;
  longitude: number;
  market_id: number | null;
  market_name: string | null;
  distance_km: number | null;
  is_default: boolean;
};

function dariApi(a: AlamatApi): Alamat {
  return {
    id: String(a.address_id),
    kategori: a.label,
    namaPenerima: a.recipient_name,
    noHp: a.recipient_phone ?? undefined,
    jalan: a.street_address ?? a.full_address,
    alamatLengkap: a.full_address,
    kelurahan: a.kelurahan ?? undefined,
    wilayah: a.kecamatan ?? "",
    kota: a.city ?? undefined,
    kodePos: a.postal_code ?? undefined,
    patokan: a.landmark ?? undefined,
    latitude: a.latitude,
    longitude: a.longitude,
    jarakKm: a.distance_km ?? undefined,
    pasarId: a.market_id ?? undefined,
    pasarNama: a.market_name ?? undefined,
    isUtama: a.is_default,
  };
}

// Kolom kosong (undefined) tidak dikirim. full_address tidak dikirim: server yang menyusunnya.
function keApi(d: AlamatInput) {
  return {
    label: d.kategori,
    recipient_name: d.namaPenerima,
    recipient_phone: d.noHp,
    street_address: d.jalan,
    kelurahan: d.kelurahan,
    kecamatan: d.wilayah,
    city: d.kota,
    postal_code: d.kodePos,
    landmark: d.patokan,
    latitude: d.latitude,
    longitude: d.longitude,
    market_id: d.pasarId,
    is_default: d.isUtama,
  };
}

const alamatApi: AlamatRepository = {
  async ambilSemua() {
    const res = await ambilJson<{ data: AlamatApi[] }>(
      "/api/customer/addresses",
    );
    return res.data.map(dariApi);
  },

  async buat(data) {
    const res = await kirimJson<{ data: AlamatApi }>(
      "/api/customer/addresses",
      keApi(data),
    );
    return dariApi(res.data);
  },

  async perbarui(id, data) {
    const res = await ubahJson<{ data: AlamatApi }>(
      `/api/customer/addresses/${id}`,
      keApi(data),
    );
    return dariApi(res.data);
  },

  async hapus(id) {
    await hapusJson(`/api/customer/addresses/${id}`);
  },

  async jadikanUtama(id) {
    const res = await tambalJson<{ data: AlamatApi }>(
      `/api/customer/addresses/${id}/default`,
    );
    return dariApi(res.data);
  },
};

export const alamatRepository: AlamatRepository = alamatApi;
