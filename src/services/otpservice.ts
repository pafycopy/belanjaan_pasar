import { ApiError, kirimJson } from "@/services/api";

export const PANJANG_OTP = 6;
export const DETIK_KIRIM_ULANG = 60;

type ResponsVerifikasi = { message: string; token: string };

export const otpService = {
  /** Kirim ulang kode OTP ke email (kode pertama sudah dikirim backend saat daftar). */
  async kirim(email: string): Promise<void> {
    await kirimJson("/api/customer/otp/resend", { email });
  },

  /** Mengembalikan token login bila kode benar, null bila kode salah / kedaluwarsa. Error lain dilempar. */
  async cek(email: string, kode: string): Promise<{ token: string } | null> {
    try {
      const res = await kirimJson<ResponsVerifikasi>("/api/customer/otp/verify", { email, code: kode });
      return { token: res.token };
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) return null;
      throw error;
    }
  },
};