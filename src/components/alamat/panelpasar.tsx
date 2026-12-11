import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "@/theme";
import { formatKm } from "@/utils/jarak";
import type { CekPasar } from "@/hooks/usecekpasar";

// Keterangan pasar + jarak di bawah peta (sama seperti layar lokasi-awal).
// Satu pasar = otomatis; lebih dari satu = customer memilih.
export default function PanelPasar({ cek }: { cek: CekPasar }) {
  const { hasil, memeriksa, galat, pasarId, setPasarId, dipilih } = cek;

  return (
    <>
      {memeriksa ? (
        <View style={[s.status, s.netral]}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[s.teks, { color: colors.dark }]}>Memeriksa pasar terdekat...</Text>
        </View>
      ) : galat ? (
        <View style={[s.status, s.gagal]}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={[s.teks, { color: colors.danger }]}>{galat}</Text>
        </View>
      ) : hasil && !hasil.dalamJangkauan ? (
        <View style={[s.status, s.gagal]}>
          <Ionicons name="close-circle" size={18} color={colors.danger} />
          <Text style={[s.teks, { color: colors.danger }]}>
            Lokasi Anda berada di luar jangkauan kami (maks. {formatKm(hasil.batasKm)} km jarak
            tempuh dari pasar terdekat). Geser pin ke lokasi yang lebih dekat.
          </Text>
        </View>
      ) : hasil && !hasil.perluPilih && dipilih ? (
        <View style={[s.status, s.netral]}>
          <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
          <Text style={[s.teks, { color: colors.dark }]}>
            {dipilih.nama} • {formatKm(dipilih.jarakKm)} km jarak tempuh
            {dipilih.durasiMenit ? ` (±${dipilih.durasiMenit} menit)` : ""}
            {hasil.metode === "straight_line" ? " • perkiraan" : ""}
          </Text>
        </View>
      ) : null}

      {!memeriksa && hasil?.dalamJangkauan && hasil.perluPilih ? (
        <>
          <Text style={s.petunjuk}>
            Ada {hasil.pasar.length} pasar yang melayani alamat ini. Pilih salah satu:
          </Text>
          <ScrollView style={s.daftar} nestedScrollEnabled>
            {hasil.pasar.map((p) => {
              const aktif = p.id === pasarId;
              return (
                <Pressable
                  key={p.id}
                  style={[s.baris, aktif && s.barisAktif]}
                  onPress={() => setPasarId(p.id)}
                >
                  <Ionicons
                    name={aktif ? "radio-button-on" : "radio-button-off"}
                    size={20}
                    color={aktif ? colors.primary : colors.muted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={s.nama}>{p.nama}</Text>
                    <Text style={s.detail}>
                      {formatKm(p.jarakKm)} km jarak tempuh
                      {p.durasiMenit ? ` • ±${p.durasiMenit} menit` : ""}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      ) : null}
    </>
  );
}

// Label tombol konfirmasi menurut kondisi cek
export function labelKonfirmasi(cek: CekPasar, mencariAlamat: boolean, awal: string): string {
  if (cek.memeriksa) return "Memeriksa lokasi...";
  if (!cek.hasil) return "Lokasi Belum Bisa Diperiksa";
  if (!cek.hasil.dalamJangkauan) return "Lokasi Terlalu Jauh";
  if (!cek.dipilih) return "Pilih Pasar Dulu";
  return mencariAlamat ? "Mencari alamat..." : awal;
}

const s = StyleSheet.create({
  status: { flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: radius.md },
  netral: { backgroundColor: colors.primarySoft },
  gagal: { backgroundColor: colors.dangerSoft },
  teks: { flex: 1, fontSize: 12, fontWeight: "700", lineHeight: 17 },
  petunjuk: { fontSize: 12, fontWeight: "700", color: colors.text },
  daftar: { maxHeight: 170 },
  baris: {
    flexDirection: "row", alignItems: "center", gap: 10, padding: 10,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: 8,
  },
  barisAktif: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  nama: { fontSize: 13, fontWeight: "800", color: colors.text },
  detail: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
