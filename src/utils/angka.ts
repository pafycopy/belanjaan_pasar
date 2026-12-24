// 2450 -> "2.450" (tidak memakai Intl supaya hasilnya sama di semua HP)
export function formatRibuan(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export const MIN_JUMLAH = 0.1;

// Membulatkan 2 desimal, supaya 1.1 + 2.2 tidak jadi 3.3000000000000003
export const bulatJumlah = (n: number) => Math.round(n * 100) / 100;

// 1.5 -> "1,5"
export const formatJumlah = (n: number) => String(bulatJumlah(n)).replace(".", ",");

// "1,5" atau "1.5" -> 1.5; selain itu null
export function bacaJumlah(teks: string): number | null {
  const t = teks.trim();
  return /^\d{1,3}([.,]\d{1,2})?$/.test(t) ? Number(t.replace(",", ".")) : null;
}