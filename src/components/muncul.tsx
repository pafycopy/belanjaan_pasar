import { ReactNode, useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type Props = {
  mulai?: boolean;
  delay?: number;
  jarak?: number;
  durasi?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export default function Muncul({
  mulai = true,
  delay = 0,
  jarak = 24,
  durasi = 550,
  style,
  children,
}: Props) {
  const p = useSharedValue(0);

  useEffect(() => {
    if (!mulai) return;
    p.set(
      withDelay(
        delay,
        withTiming(1, { duration: durasi, easing: Easing.out(Easing.cubic) }),
      ),
    );
  }, [mulai, delay, durasi, p]);

  const gaya = useAnimatedStyle(() => ({
    opacity: p.get(),
    transform: [{ translateY: (1 - p.get()) * jarak }],
  }));

  return <Animated.View style={[style, gaya]}>{children}</Animated.View>;
}