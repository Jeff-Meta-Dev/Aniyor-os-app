import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { shadow, useStyles } from "../theme/ThemeProvider";

type Props = { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; flush?: boolean; tone?: "default" | "soft" | "alt" };

export function Card({ children, style, onPress, flush, tone = "default" }: Props) {
  const s = useStyles((c) => ({
    card: { borderRadius: 22, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, padding: 16, ...shadow(0.06, 16, 6) },
    soft: { backgroundColor: c.primarySoft, borderColor: "transparent" },
    alt: { backgroundColor: c.surfaceAlt, borderColor: "transparent" },
    flush: { paddingVertical: 4 },
  }));
  const st = [s.card, tone === "soft" && s.soft, tone === "alt" && s.alt, flush && s.flush, style];
  if (!onPress) return <View style={st}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [st, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}>
      {children}
    </Pressable>
  );
}
