import { useSyncExternalStore } from "react";

let selesai = false;
const pendengar = new Set<() => void>();

export function tandaiSplashSelesai() {
  if (selesai) return;
  selesai = true;
  pendengar.forEach((fn) => fn());
}

export function useSplashSelesai() {
  return useSyncExternalStore(
    (fn) => {
      pendengar.add(fn);
      return () => pendengar.delete(fn);
    },
    () => selesai,
    () => true,
  );
}