import { useState } from "react";
import { RefreshControl, RefreshControlProps } from "react-native";
import { popup } from "@/components/ui/popup";
import { colors } from "@/theme";

type Props = Omit<RefreshControlProps, "refreshing" | "onRefresh"> & {
  muat: () => Promise<unknown>;
};

export default function TarikSegarkan({ muat, ...props }: Props) {
  const [memuat, setMemuat] = useState(false);

  const segarkan = async () => {
    setMemuat(true);
    try {
      await muat();
    } catch {
      popup.alert("Gagal memuat", "Periksa koneksi internet Anda, lalu coba lagi.");
    } finally {
      setMemuat(false);
    }
  };

  return (
    <RefreshControl
      {...props}
      refreshing={memuat}
      onRefresh={segarkan}
      colors={[colors.primary]}
      tintColor={colors.primary}
    />
  );
}