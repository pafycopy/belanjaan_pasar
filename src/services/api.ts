// Klien HTTP tipis untuk backend Belanjaan Pasar.
// Alamat server diatur lewat EXPO_PUBLIC_API_URL (lihat .env.example); bawaannya server produksi.

export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? "https://api.belanjaanpasar.com"
).replace(/\/+$/, "");
// export const API_URL = (process.env.EXPO_PUBLIC_API_LOKAL_URL ?? "http://10.0.2.2:8000").replace(/\/+$/, "");

const BATAS_WAKTU_MS = 15000;

// Token login (Sanctum). Diisi oleh SesiProvider; bila ada, otomatis dikirim di setiap permintaan.
let tokenAktif: string | null = null;
export function setTokenApi(token: string | null) {
  tokenAktif = token;
}

export class ApiError extends Error {
  readonly status: number; // 0 = gagal terhubung / waktu habis
  readonly kode?: string; // error_code dari backend, mis. "EMAIL_NOT_VERIFIED"
  readonly galat?: Record<string, string[]>; // galat per kolom (respons 422)
  readonly data?: unknown; // isi respons apa adanya
  constructor(
    status: number,
    message: string,
    rinci?: { kode?: string; galat?: Record<string, string[]>; data?: unknown },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.kode = rinci?.kode;
    this.galat = rinci?.galat;
    this.data = rinci?.data;
  }
}

type Query = Record<string, string | number | undefined>;

function susunQuery(query?: Query): string {
  if (!query) return "";
  const bagian = Object.entries(query)
    .filter(([, nilai]) => nilai !== undefined && nilai !== "")
    .map(
      ([kunci, nilai]) =>
        `${encodeURIComponent(kunci)}=${encodeURIComponent(String(nilai))}`,
    );
  return bagian.length > 0 ? `?${bagian.join("&")}` : "";
}

type Opsi = {
  metode: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Query;
  body?: unknown;
  sinyal?: AbortSignal;
};

/**
 * Panggilan dasar ke backend. Melempar ApiError bila gagal.
 * Bila `sinyal` dibatalkan oleh pemanggil, error aslinya (AbortError) diteruskan apa adanya.
 */
async function panggil<T>(
  path: string,
  { metode, query, body, sinyal }: Opsi,
): Promise<T> {
  const pengendali = new AbortController();
  const batalkan = () => pengendali.abort();
  if (sinyal?.aborted) batalkan();
  sinyal?.addEventListener("abort", batalkan);
  const timer = setTimeout(batalkan, BATAS_WAKTU_MS);

  try {
    let res: Response;
    try {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (body !== undefined) headers["Content-Type"] = "application/json";
      if (tokenAktif) headers.Authorization = `Bearer ${tokenAktif}`;

      res = await fetch(`${API_URL}${path}${susunQuery(query)}`, {
        method: metode,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: pengendali.signal,
      });
    } catch (error) {
      if (sinyal?.aborted) throw error;
      throw new ApiError(
        0,
        "Tidak bisa terhubung ke server. Periksa koneksi internet Anda.",
      );
    }

    let isi: unknown = null;
    try {
      isi = await res.json();
    } catch {
      if (res.ok) throw new ApiError(res.status, "Respons server tidak valid.");
    }

    if (!res.ok) {
      const obj = (isi && typeof isi === "object" ? isi : {}) as {
        message?: unknown;
        error_code?: unknown;
        errors?: unknown;
      };
      throw new ApiError(
        res.status,
        typeof obj.message === "string"
          ? obj.message
          : `Permintaan gagal (${res.status}).`,
        {
          kode: typeof obj.error_code === "string" ? obj.error_code : undefined,
          galat:
            obj.errors && typeof obj.errors === "object"
              ? (obj.errors as Record<string, string[]>)
              : undefined,
          data: isi,
        },
      );
    }
    return isi as T;
  } finally {
    clearTimeout(timer);
    sinyal?.removeEventListener("abort", batalkan);
  }
}

/** GET JSON dari backend. */
export const ambilJson = <T>(
  path: string,
  query?: Query,
  sinyal?: AbortSignal,
) => panggil<T>(path, { metode: "GET", query, sinyal });

/** POST JSON ke backend. */
export const kirimJson = <T>(
  path: string,
  body?: unknown,
  sinyal?: AbortSignal,
) => panggil<T>(path, { metode: "POST", body: body ?? {}, sinyal });

export const ubahJson = <T>(
  path: string,
  body?: unknown,
  sinyal?: AbortSignal,
) => panggil<T>(path, { metode: "PUT", body: body ?? {}, sinyal });
export const tambalJson = <T>(
  path: string,
  body?: unknown,
  sinyal?: AbortSignal,
) => panggil<T>(path, { metode: "PATCH", body: body ?? {}, sinyal });
export const hapusJson = <T>(path: string, sinyal?: AbortSignal) =>
  panggil<T>(path, { metode: "DELETE", sinyal });
