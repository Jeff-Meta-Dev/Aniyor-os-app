import { View } from "react-native";
import { useStyles, useTheme } from "../theme/ThemeProvider";
import { T } from "./Text";

type Tone = "success" | "info" | "primary" | "danger" | "mute";
const map: Record<string, Tone> = { Planning: "success", Upcoming: "info", Active: "primary", Live: "danger", Past: "mute", Paid: "success", Due: "danger", Partial: "primary", Pending: "mute", Leader: "primary" };

export function Pill({ label, tone }: { label: string; tone?: Tone }) {
  const { c } = useTheme();
  const t = tone ?? map[label] ?? "mute";
  const fg = { success: c.success, info: c.info, primary: c.primaryInk, danger: c.danger, mute: c.mute }[t];
  const bg = { success: c.successSoft, info: c.infoSoft, primary: c.primarySoft, danger: c.dangerSoft, mute: c.surfaceAlt }[t];
  const s = useStyles(() => ({
    pill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", height: 26, paddingHorizontal: 11, borderRadius: 13 },
    dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  }));
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {label === "Live" && <View style={[s.dot, { backgroundColor: fg }]} />}
      <T v="caption" color={fg}>
        {label}
      </T>
    </View>
  );
}
