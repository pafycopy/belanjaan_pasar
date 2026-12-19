const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MS_HARI = 86_400_000;

/** "Hari ini", "Kemarin", "3 hari lalu", atau "12 Des 2026" untuk yang lebih lama. */
export function waktuUlasan(iso?: string, sekarang: number = Date.now()): string {
  if (!iso) return "";
  const waktu = new Date(iso).getTime();
  if (!Number.isFinite(waktu)) return "";

  const hari = Math.floor((sekarang - waktu) / MS_HARI);
  if (hari <= 0) return "Hari ini";
  if (hari === 1) return "Kemarin";
  if (hari < 7) return `${hari} hari lalu`;

  const d = new Date(waktu);
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Budi S." -> "B", dipakai untuk avatar. */
export function inisialNama(nama: string): string {
  return nama.trim().charAt(0).toUpperCase() || "P";
}