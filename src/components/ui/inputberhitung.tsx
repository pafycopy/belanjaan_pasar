import { ComponentProps } from "react";
import { StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { colors } from "@/theme";

type Props = ComponentProps<typeof TextInput> & {
  value: string;
  maxLength: number;
  wadahStyle?: StyleProp<ViewStyle>; // margin luar ditaruh di sini
};

// Kotak catatan dengan penghitung "12/255" di pojok kanan bawah
export default function InputBerhitung({ style, wadahStyle, ...props }: Props) {
  return (
    <View style={wadahStyle}>
      <TextInput {...props} multiline style={[style, styles.ruang]} />
      <Text style={styles.hitungan} pointerEvents="none">
        {props.value.length}/{props.maxLength}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ruang: { paddingBottom: 24 }, // supaya ketikan tidak menimpa angka
  hitungan: { position: "absolute", right: 10, bottom: 6, fontSize: 11, color: colors.muted },
});