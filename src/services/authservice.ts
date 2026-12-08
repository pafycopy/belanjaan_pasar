import { kirimJson } from "@/services/api";

// Backend mencocokkan nomor telepon apa adanya, jadi buang spasi dan tanda hubung: "0812-3456-7890" -> "081234567890"
const bersihkanTelepon = (t: string) => t.replace(/[^\d+]/g, "");

type ResponsMasuk = { message: string; token: string };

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
};