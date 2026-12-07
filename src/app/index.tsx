import { Redirect } from "expo-router";
import { useSesi } from "@/context/sesi";
import ScreenState from "@/components/ui/screenstate";

// Sudah masuk -> langsung beranda (tanpa lewat login). Belum -> welcome.
export default function Index() {
  const { masuk, memuat } = useSesi();
  if (memuat) return <ScreenState loading />;
  return <Redirect href={masuk ? "/(tabs)" : "/welcome"} />;
}
