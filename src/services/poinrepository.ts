import { ambilJson, kirimJson } from "@/services/api";
import {
  HalamanRiwayatPoin,
  StatusHari,
  StatusPoin,
  TipePoin,
} from "@/types/poin";

/**
 * Poin disimpan dan dihitung di server (per akun). Aturan klaim, siklus 7 hari,
 * dan hari yang terlewat semuanya diputuskan backend.
 */
export interface PoinRepository {
  ambil(): Promise<StatusPoin>;
  klaim(): Promise<StatusPoin>;
  riwayat(halaman: number): Promise<HalamanRiwayatPoin>;
}

// Bentuk data dari backend (PoinService::status)
type PoinApi = {
  total_points: number;
  today_day: number;
  tomorrow_day: number;
  phase: "bisa" | "sudah";
  claimed_days: number;
  last_claim_date: string | null;
  days: {
    day: number;
    points: number;
    note: string | null;
    bonus: boolean;
    date: string;
    status: StatusHari;
  }[];
};

function dariApi(p: PoinApi): StatusPoin {
  return {
    total: p.total_points,
    hariIni: p.today_day,
    hariBesok: p.tomorrow_day,
    fase: p.phase,
    hariTerklaim: p.claimed_days,
    tanggalKlaimTerakhir: p.last_claim_date,
    hari: p.days.map((h) => ({
      hari: h.day,
      poin: h.points,
      keterangan: h.note ?? undefined,
      bonus: h.bonus,
      tanggal: h.date,
      status: h.status,
    })),
  };
}

// Bentuk paginasi Laravel dari GET /points/history
type RiwayatApi = {
  data: {
    point_transaction_id: number;
    type: TipePoin;
    amount: number;
    balance_after: number;
    note: string | null;
    created_at: string;
  }[];
  current_page: number;
  last_page: number;
};

const poinApi: PoinRepository = {
  async ambil() {
    const res = await ambilJson<{ data: PoinApi }>("/api/customer/points");
    return dariApi(res.data);
  },

  async klaim() {
    const res = await kirimJson<{ data: PoinApi }>(
      "/api/customer/points/claim",
    );
    return dariApi(res.data);
  },

  async riwayat(halaman) {
    const res = await ambilJson<RiwayatApi>("/api/customer/points/history", {
      page: halaman,
    });
    return {
      data: res.data.map((t) => ({
        id: t.point_transaction_id,
        tipe: t.type,
        jumlah: t.amount,
        saldo: t.balance_after,
        catatan: t.note ?? undefined,
        waktu: Date.parse(t.created_at),
      })),
      adaBerikutnya: res.current_page < res.last_page,
    };
  },
};

export const poinRepository: PoinRepository = poinApi;
