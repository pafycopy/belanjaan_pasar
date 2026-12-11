import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
  ImageSourcePropType,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { alpha, colors, fontSize, radius, spacing } from "@/theme";

export type Promo = {
  id: string;
  tag: string; // contoh: "PROMO UTAMA HARI INI"
  until?: string; // contoh: "s/d 10.00 WIB"
  title: string; // contoh: "BOCIN"
  subtitle?: string; // contoh: "(Beli Obral Cuan!)"
  description: string;
  image?: ImageSourcePropType; // gambar latar (opsional)
  hanyaGambar?: boolean;
};

type Props = {
  promos?: Promo[];
  onPressPromo?: (promo: Promo) => void;
  autoPlay?: boolean; // bergeser otomatis (bawaan: aktif)
  cardHeight?: number; // tinggi semua kartu
  interval?: number; // jeda antar geseran, milidetik
  style?: StyleProp<ViewStyle>; // gaya pembungkus
  cardStyle?: StyleProp<ViewStyle>; // gaya tiap kartu
};

export default function PromoCarousel({
  promos = [],
  onPressPromo,
  autoPlay = true,
  interval = 4000,
  cardHeight = 170,
  style,
  cardStyle,
}: Props) {
  // Amankan komponen jika data promo belum tersedia atau nilainya bukan array.
  const daftarPromo = Array.isArray(promos) ? promos : [];

  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Promo>>(null);
  const touching = useRef(false);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width > 0) setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  // Geser otomatis. Timer dimulai ulang setiap kali index berubah,
  // jadi setelah pengguna menggeser sendiri, hitungan 4 detik mulai dari awal.
  useEffect(() => {
    if (!autoPlay || daftarPromo.length < 2 || width === 0) return;
    const timer = setTimeout(() => {
      if (touching.current) {
        setIndex((i) => i); // sedang disentuh: lewati, jadwalkan lagi
        return;
      }
      const next = (index + 1) % daftarPromo.length;
      listRef.current?.scrollToOffset({ offset: next * width, animated: true });
      setIndex(next);
    }, interval);
    return () => clearTimeout(timer);
  }, [index, autoPlay, interval, daftarPromo.length, width]);

  return (
    <View style={style} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 ? (
        <FlatList
          ref={listRef}
          data={daftarPromo}
          keyExtractor={(p) => p.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={() => (touching.current = true)}
          onScrollEndDrag={() => (touching.current = false)}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item }) => (
            <View style={{ width, paddingHorizontal: spacing.lg }}>
              <Pressable
                onPress={() => onPressPromo?.(item)}
                style={[
                  styles.card,
                  item.hanyaGambar
                    ? styles.kartuGambar
                    : { height: cardHeight },
                  cardStyle,
                ]}
              >
                {item.image ? (
                  <>
                    <Image
                      source={item.image}
                      resizeMode="cover"
                      style={StyleSheet.absoluteFill}
                    />
                    {item.hanyaGambar ? null : (
                      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
                    )}
                  </>
                ) : null}

                <View
                  style={[styles.content, item.hanyaGambar && styles.sembunyi]}
                >
                  <View style={styles.topRow}>
                    <View style={styles.tag}>
                      <Ionicons name="flash" size={12} color={colors.white} />
                      <Text style={styles.tagText}>{item.tag}</Text>
                    </View>
                    {item.until ? (
                      <View style={styles.timer}>
                        <Ionicons
                          name="alarm-outline"
                          size={13}
                          color={colors.white}
                        />
                        <Text style={styles.timerText}>{item.until}</Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={styles.title}>
                    {item.title}
                    {item.subtitle ? (
                      <Text style={styles.subtitle}> {item.subtitle}</Text>
                    ) : null}
                  </Text>
                  <Text style={styles.description}>{item.description}</Text>
                </View>
              </Pressable>
            </View>
          )}
        />
      ) : null}

      {/* Titik penanda: melayang di atas bagian bawah kartu */}
      {daftarPromo.length > 1 ? (
        <View pointerEvents="none" style={styles.dots}>
          {daftarPromo.map((p, i) => (
            <View
              key={p.id}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.dark,
    borderRadius: radius.card,
    padding: 14,
    paddingBottom: 30, // ruang untuk titik penanda di dalam kartu
    overflow: "hidden",
  },
  overlay: { backgroundColor: alpha.black45 },
  content: { gap: spacing.sm },
  sembunyi: { display: "none" },
  kartuGambar: { aspectRatio: 2, padding: 0, paddingBottom: 0 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.promoTag,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { color: colors.white, fontSize: fontSize.xxs, fontWeight: "700" },
  timer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: alpha.black30,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timerText: { color: colors.white, fontSize: fontSize.xxs, fontWeight: "600" },
  title: { color: colors.white, fontSize: fontSize.display, fontWeight: "800" },
  subtitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.promoSubtitle,
  },
  description: {
    color: colors.primarySoft,
    fontSize: fontSize.sm,
    lineHeight: 17,
  },
  dots: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: alpha.white45,
  },
  dotActive: { width: 16, backgroundColor: colors.white },
});
