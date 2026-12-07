import type { Router } from "expo-router";

// Pindah ke layar utama sambil MENGOSONGKAN riwayat navigasi,
// supaya tombol back tidak kembali ke layar login/daftar/welcome.
function resetKe(router: Router, href: "/(tabs)" | "/welcome") {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

export const keBeranda = (router: Router) => resetKe(router, "/(tabs)");
export const keWelcome = (router: Router) => resetKe(router, "/welcome");
