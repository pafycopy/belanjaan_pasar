import { Tabs } from "expo-router";
import { Image } from "expo-image";
import { colors } from "@/theme";
import { useBadge } from "@/context/badge";

const titik = {
  backgroundColor: colors.danger,
  minWidth: 10,
  maxHeight: 10,
  borderRadius: 5,
  fontSize: 1,
  lineHeight: 10,
};

export default function TabsLayout() {
  const badge = useBadge();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: {
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Beranda",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/icon/home-nav.svg")}
              tintColor={color as string}
              style={{ width: 21, height: 18 }}
              contentFit="contain"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="produk"
        options={{
          title: "Produk",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/icon/produk-nav.svg")}
              tintColor={color as string}
              style={{ width: 20, height: 20 }}
              contentFit="contain"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="ngebelanjain"
        options={{
          title: "Ngebelanjain",
          tabBarBadge: badge.ngebelanjain ? "" : undefined,
          tabBarBadgeStyle: titik,
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/icon/ngeblanjain-nav.svg")}
              tintColor={color as string}
              style={{ width: 29, height: 21 }}
              contentFit="contain"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="pesanan"
        options={{
          title: "Pesanan",
          tabBarBadge: badge.pesanan ? "" : undefined,
          tabBarBadgeStyle: titik,
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/icon/pesanan-nav.svg")}
              tintColor={color as string}
              style={{ width: 20, height: 20 }}
              contentFit="contain"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="akun"
        options={{
          title: "Akun",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/icon/akun-nav.svg")}
              tintColor={color as string}
              style={{ width: 20, height: 20 }}
              contentFit="contain"
            />
          ),
        }}
      />
    </Tabs>
  );
}
