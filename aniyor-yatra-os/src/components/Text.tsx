import { Platform, Text as TextNative, type TextProps, type TextStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type { Colors } from "../theme/colors";

const web = Platform.OS === "web";
type W = "400" | "500" | "600" | "700";

const display = (w: "600" | "700"): TextStyle =>
  web
    ? { fontFamily: "Fraunces, 'Tiro Devanagari Hindi', serif", fontWeight: w }
    : { fontFamily: w === "700" ? "Fraunces_700Bold" : "Fraunces_600SemiBold" };

const body = (w: W): TextStyle => {
  if (web) return { fontFamily: "Mukta, system-ui, sans-serif", fontWeight: w };
  const m = { "400": "Mukta_400Regular", "500": "Mukta_500Medium", "600": "Mukta_600SemiBold", "700": "Mukta_700Bold" };
  return { fontFamily: m[w] };
};

export const variants = {
  hero: { ...display("700"), fontSize: 32, lineHeight: 38 },
  h1: { ...display("600"), fontSize: 28, lineHeight: 34 },
  h2: { ...display("600"), fontSize: 22, lineHeight: 28 },
  h3: { ...display("600"), fontSize: 18, lineHeight: 24 },
  title: { ...body("600"), fontSize: 16, lineHeight: 21 },
  body: { ...body("400"), fontSize: 15, lineHeight: 22 },
  small: { ...body("400"), fontSize: 13, lineHeight: 18 },
  label: { ...body("600"), fontSize: 13, lineHeight: 18 },
  caption: { ...body("600"), fontSize: 12, lineHeight: 16 },
  overline: { ...body("700"), fontSize: 11, lineHeight: 14, letterSpacing: 1.2, textTransform: "uppercase" },
} as const;

type Props = TextProps & { v?: keyof typeof variants; color?: keyof Colors | (string & {}); center?: boolean };

export function T({ v = "body", color = "text", center, style, ...rest }: Props) {
  const { c } = useTheme();
  const col = (c as Record<string, string>)[color] ?? color;
  return <TextNative {...rest} style={[variants[v] as TextStyle, { color: col }, center && { textAlign: "center" }, style]} />;
}

const variantMap = {
  titleLarge: "h1",
  title: "h3",
  body: "body",
  label: "label",
  caption: "caption",
} as const;

export function Text({ variant = "body", color = "text", style, ...rest }: TextProps & { variant?: keyof typeof variantMap; color?: keyof Colors | (string & {}); }) {
  const { c } = useTheme();
  const col = (c as Record<string, string>)[color] ?? color;
  const v = variantMap[variant as keyof typeof variantMap] ?? "body";
  return <TextNative {...rest} style={[variants[v] as TextStyle, { color: col }, style]} />;
}
