// Layanan OTP via email.
// Saat ini masih simulasi (belum ada server). Ganti isi kedua fungsi ini dengan
// pemanggilan API sungguhan: kirim kode ke email, lalu cek kode yang dimasukkan.

export const PANJANG_OTP = 6;
export const DETIK_KIRIM_ULANG = 60;

export const otpService = {
  /** Meminta server mengirim kode OTP ke email. */
  async kirim(_email: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 400));
  },

  /** Mengecek kode OTP. Mengembalikan true bila benar. (Simulasi: kode 6 digit apa pun dianggap benar.) */
  async cek(_email: string, kode: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    return kode.length === PANJANG_OTP;
  },
};
