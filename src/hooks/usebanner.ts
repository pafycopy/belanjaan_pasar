import { useEffect, useState } from "react";
import { muatBanner, type Banner } from "@/services/bannerrepository";

/** Banner beranda dari backend. Gagal muat = tidak ada banner (carousel disembunyikan). */
export function useBanner(pasarId?: number): Banner[] {
  const [banner, setBanner] = useState<Banner[]>([]);

  useEffect(() => {
    const pengendali = new AbortController();
    muatBanner(pasarId, pengendali.signal)
      .then(setBanner)
      .catch(() => {
        if (!pengendali.signal.aborted) setBanner([]);
      });
    return () => pengendali.abort();
  }, [pasarId]);

  return banner;
}