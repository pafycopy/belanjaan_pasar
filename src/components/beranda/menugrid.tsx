import { useRef, useState } from "react";
import type { ComponentProps } from "react";
import {
  Animated,
  View,
  Text,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type LayoutChangeEvent,
} from "react-native";
import { Image, type ImageSource } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { alpha, colors } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

export type MenuItem = {
  id: string;
  label: string;
  icon: IconName;
  iconImage?: ImageSource | number;
  badge?: boolean;
  iconBackground?: string;
  onPress?: () => void;
};

type Props = {
  items: MenuItem[];
  style?: StyleProp<ViewStyle>;
};

function MenuTombol({ item }: { item: MenuItem }) {
  const skala = useRef(new Animated.Value(1)).current;
  const [boxSize, setBoxSize] = useState(46);
  const warna = item.iconBackground ?? colors.dark;
  const iconSize = boxSize * 0.65;

  const pantul = (nilai: number) =>
    Animated.spring(skala, {
      toValue: nilai,
      speed: 30,
      bounciness: 10,
      useNativeDriver: true,
    }).start();

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const size = Math.min(width, height);
    if (size > 0) setBoxSize(size);
  };

  return (
    <Pressable
      onPress={item.onPress}
      onPressIn={() => pantul(0.88)}
      onPressOut={() => pantul(1)}
      style={styles.item}
      accessibilityRole="button"
      accessibilityLabel={item.label}
    >
      <Animated.View style={[styles.bayangan, { shadowColor: warna, transform: [{ scale: skala }] }]}>
        <View onLayout={handleLayout} style={[styles.iconBox, { backgroundColor: warna }]}>
          {/* Kilau dari kiri atas, supaya berlaku untuk warna ikon apa pun */}
          <LinearGradient
            colors={[alpha.white35, alpha.white05, alpha.black25]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {item.iconImage ? (
            <Image
              source={item.iconImage}
              style={{ width: iconSize, height: iconSize }}
              contentFit="contain"
            />
          ) : (
            <Ionicons name={item.icon} size={iconSize} color={colors.white} />
          )}
        </View>
        {item.badge ? <View style={styles.badge} /> : null}
      </Animated.View>

      <Text style={styles.label} numberOfLines={2}>
        {item.label}
      </Text>
    </Pressable>
  );
}

export default function MenuGrid({ items, style }: Props) {
  return (
    <View style={[styles.row, style]}>
      {items.map((item) => (
        <MenuTombol key={item.id} item={item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start" },
  item: { flex: 1, alignItems: "center", gap: 8, paddingHorizontal: 3 },
  bayangan: {
    borderRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.white,
  },
  label: {
    fontSize: 11,
    lineHeight: 13,
    fontWeight: "600",
    textAlign: "center",
    color: colors.text,
    minHeight: 26,
  },
});