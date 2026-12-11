import { kirimJson } from "@/services/api";

// Backend mencocokkan nomor telepon apa adanya, jadi buang spasi dan tanda hubung: "0812-3456-7890" -> "081234567890"
const bersihkanTelepon = (t: string) => t.replace(/[^\d+]/g, "");

type ResponsMasuk = { message: string; token: string };
type ResponsGoogle = { message: string; token: string; is_new: boolean };

export const authService = {
  /** Membuat akun (belum terverifikasi). Backend langsung mengirim kode OTP ke email. */
  async daftar(p: { nama: string; telepon: string; email: string; password: string }): Promise<void> {
    await kirimJson("/api/customer/register", {
      name: p.nama,
      phone: bersihkanTelepon(p.telepon),
      email: p.email,
      password: p.password,
    });
  },

  /** identifier = email atau nomor telepon. Melempar ApiError (kode EMAIL_NOT_VERIFIED bila belum verifikasi). */
  async masuk(identifier: string, password: string): Promise<{ token: string }> {
    const id = identifier.trim();
    const res = await kirimJson<ResponsMasuk>("/api/customer/login", {
      identifier: id.includes("@") ? id : bersihkanTelepon(id),
      password,
    });
    return { token: res.token };
  },

  /** Masuk/daftar lewat Google. mode "register" ditolak backend (ACCOUNT_EXISTS) bila akun sudah terdaftar. */
  async google(
    idToken: string,
    mode: "login" | "register" = "login",
  ): Promise<{ token: string; baru: boolean }> {
    const res = await kirimJson<ResponsGoogle>("/api/customer/google", {
      id_token: idToken,
      mode,
    });
    return { token: res.token, baru: res.is_new };
  },
};