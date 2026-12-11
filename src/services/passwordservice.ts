import { ApiError, kirimJson } from "@/services/api";

export const passwordService = {
  /** Minta kode pemulihan. Respons backend sama untuk email apa pun, jadi tidak ada info akun yang bocor. */
  async kirimKode(email: string): Promise<void> {
    await kirimJson("/api/customer/password/forgot", { email });
  },

  /** true = password diganti; false = kode salah / kedaluwarsa. Error lain dilempar. */
  async reset(email: string, kode: string, passwordBaru: string): Promise<boolean> {
    try {
      await kirimJson("/api/customer/password/reset", {
        email,
        code: kode,
        password: passwordBaru,
      });
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.galat?.code) return false;
      throw error;
    }
  },
};