import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { shadow, useStyles, useTheme } from "../theme/ThemeProvider";
import { Gradient } from "./Gradient";
import { T } from "./Text";

type Props = {
  label?: string;
  title?: string;
  onPress?: () => void | Promise<void>;
  variant?: "primary" | "ghost" | "soft";
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  disabled?: boolean;
};

export function Button({ label, title, onPress, variant = "primary", icon, style, small, disabled = false }: Props) {
  const { c } = useTheme();
  const s = useStyles((col) => ({
    base: { height: small ? 44 : 52, borderRadius: 16, overflow: "hidden", alignItems: "center", justifyContent: "center" },
    primary: { ...shadow(0.3, 14, 6, col.primaryDeep) },
    ghost: { borderWidth: 1.5, borderColor: col.line, backgroundColor: col.surface },
    soft: { backgroundColor: col.primarySoft },
    row: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20 },
  }));
  const fg = variant === "primary" ? c.onPrimary : variant === "soft" ? c.primaryInk : c.text;
  const content = label ?? title ?? "";

  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={disabled ? undefined : onPress} style={({ pressed }) => [s.base, s[variant], disabled && { opacity: 0.6 }, pressed && !disabled && { opacity: 0.88, transform: [{ scale: 0.98 }] }, style]}>
      {variant === "primary" && <Gradient colors={[c.primary, c.primaryDeep]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />}
      <View style={s.row}>
        {icon}
        <T v="title" color={fg}>
          {content}
        </T>
      </View>
    </Pressable>
  );
}
