import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useStyles, useTheme } from "../theme/ThemeProvider";
import { Gradient } from "./Gradient";
import { T } from "./Text";

export function Progress({ value, label, height = 8 }: { value: number; label?: string; height?: number }) {
  const { c } = useTheme();
  const s = useStyles((col) => ({ track: { height, borderRadius: height, backgroundColor: col.primarySoft, overflow: "hidden" } }));
  return (
    <View>
      <View style={s.track}>
        <Gradient colors={[c.gold, c.primary]} horizontal style={{ width: `${Math.min(100, value)}%`, height }} />
      </View>
      {label ? (
        <T v="small" color="mute" style={{ marginTop: 6 }}>
          {label}
        </T>
      ) : null}
    </View>
  );
}

export function Ring({ value, size = 96, stroke = 9, label, sub }: { value: number; size?: number; stroke?: number; label?: string; sub?: string }) {
  const { c } = useTheme();
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.primarySoft} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.primary} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${(len * value) / 100} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <T v="h2">{label ?? `${value}%`}</T>
      {sub ? (
        <T v="caption" color="mute">
          {sub}
        </T>
      ) : null}
    </View>
  );
}
