import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Platform, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from "react-native";
import { dark, light, type Colors } from "./colors";

type LegacyColors = Colors & {
  border: string;
  card: string;
  textSecondary: string;
  textTertiary: string;
  background: string;
  muted: string;
};

type Ctx = { c: Colors; colors: LegacyColors; isDark: boolean; setDark: (v: boolean) => void };

const buildLegacyColors = (c: Colors): LegacyColors => ({
  ...c,
  border: c.line,
  card: c.surface,
  textSecondary: c.mute,
  textTertiary: c.mute,
  background: c.bg,
  muted: c.mute,
}) as LegacyColors;

const ThemeCtx = createContext<Ctx>({ c: light, colors: buildLegacyColors(light), isDark: false, setDark: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setDark] = useState(false);
  const value = useMemo(() => {
    const c = isDark ? dark : light;
    return { c, colors: buildLegacyColors(c), isDark, setDark };
  }, [isDark]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);

export function useStyles<T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(factory: (c: Colors) => T): T {
  const { c } = useTheme();
  return useMemo(() => StyleSheet.create(factory(c)) as T, [c]);
}

export function shadow(opacity = 0.08, radiusPx = 14, y = 4, color = "#5A3A10"): ViewStyle {
  if (Platform.OS === "web") {
    const alpha = Math.round(opacity * 255).toString(16).padStart(2, "0");
    return { boxShadow: `0 ${y}px ${radiusPx}px ${color}${alpha}` };
  }
  return {
    shadowColor: color,
    shadowOpacity: opacity,
    shadowRadius: radiusPx,
    shadowOffset: { width: 0, height: y },
    elevation: Math.round(radiusPx / 3),
  };
}
