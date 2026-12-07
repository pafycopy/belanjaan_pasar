// Klien HTTP tipis untuk backend Belanjaan Pasar.
// Alamat server diatur lewat EXPO_PUBLIC_API_URL (lihat .env.example); bawaannya server produksi.

// export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://api.belanjaanpasar.com").replace(/\/+$/, "");
export const API_URL = (process.env.EXPO_LOKAL_API_URL ?? "http://10.0.2.2:8000").replace(/\/+$/, "");

const BATAS_WAKTU_MS = 15000;

export class ApiError extends Error {
  readonly status: number; // 0 = gagal terhubung / waktu habis
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Query = Record<string, string | number | undefined>;

function susunQuery(query?: Query): string {
  if (!query) return "";
  const bagian = Object.entries(query)
    .filter(([, nilai]) => nilai !== undefined && nilai !== "")
    .map(([kunci, nilai]) => `${encodeURIComponent(kunci)}=${encodeURIComponent(String(nilai))}`);
  return bagian.length > 0 ? `?${bagian.join("&")}` : "";
}

/**
 * GET JSON dari backend. Melempar ApiError bila gagal.
 * Bila `sinyal` dibatalkan oleh pemanggil, error aslinya (AbortError) diteruskan apa adanya.
 */
export async function ambilJson<T>(path: string, query?: Query, sinyal?: AbortSignal): Promise<T> {
  const pengendali = new AbortController();
  const batalkan = () => pengendali.abort();
  if (sinyal?.aborted) batalkan();
  sinyal?.addEventListener("abort", batalkan);
  const timer = setTimeout(batalkan, BATAS_WAKTU_MS);

  try {
    let res: Response;
    try {
      res = await fetch(`${API_URL}${path}${susunQuery(query)}`, {
        headers: { Accept: "application/json" },
        signal: pengendali.signal,
      });
    } catch (error) {
      if (sinyal?.aborted) throw error;
      throw new ApiError(0, "Tidak bisa terhubung ke server. Periksa koneksi internet Anda.");
    }

    let isi: unknown = null;
    try {
      isi = await res.json();
    } catch {
      if (res.ok) throw new ApiError(res.status, "Respons server tidak valid.");
    }

    if (!res.ok) {
      const pesan =
        isi && typeof isi === "object" && typeof (isi as { message?: unknown }).message === "string"
          ? (isi as { message: string }).message
          : `Permintaan gagal (${res.status}).`;
      throw new ApiError(res.status, pesan);
    }
    return isi as T;
  } finally {
    clearTimeout(timer);
    sinyal?.removeEventListener("abort", batalkan);
  }
}
