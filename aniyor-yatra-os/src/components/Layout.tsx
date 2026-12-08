import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useStyles, useTheme } from "../theme/ThemeProvider";
import { Gradient } from "./Gradient";
import { Mandala } from "./Mandala";
import { T } from "./Text";

export function Screen({ children, style, hero }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; hero?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {hero && <Gradient colors={[c.heroTop, c.heroMid, c.bg]} style={{ position: "absolute", top: 0, left: 0, right: 0, height: 320 }} />}
      {hero && (
        <View style={{ position: "absolute", top: -50, right: -70, pointerEvents: "none" }}>
          <Mandala size={260} />
        </View>
      )}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[{ paddingHorizontal: 20, paddingBottom: 120 }, style]}>
        {children}
      </ScrollView>
    </View>
  );
}

export function Header({ title, sub, onBack, right }: { title: string; sub?: string; onBack: () => void; right?: React.ReactNode }) {
  const { c } = useTheme();
  const s = useStyles((col) => ({
    bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 8, gap: 4, backgroundColor: col.surface, borderBottomWidth: 1, borderBottomColor: col.line },
    back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  }));
  return (
    <View style={s.bar}>
      <Pressable accessibilityLabel="Back" onPress={onBack} style={s.back}>
        <ArrowLeft color={c.text} size={22} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <T v="h3">{title}</T>
        {sub ? (
          <T v="caption" color="mute">
            {sub}
          </T>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 26, marginBottom: 10 }}>
      <T v="h3">{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <T v="label" color="primaryDeep">
            {action}
          </T>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Avatar({ name, size = 42 }: { name: string; size?: number }) {
  const { c } = useTheme();
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return (
    <Gradient colors={[c.gold, c.primary]} style={{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center" }}>
      <T v="title" color="#fff" style={{ fontSize: size * 0.36 }}>
        {initials}
      </T>
    </Gradient>
  );
}

export const Layout = Screen;
