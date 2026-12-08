import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { useStyles, useTheme } from "../theme/ThemeProvider";
import { T } from "./Text";

type Tone = "primary" | "success" | "info" | "lotus" | "mute";

export function IconBadge({ children, tone = "primary", size = 42 }: { children: React.ReactNode; tone?: Tone; size?: number }) {
  const { c } = useTheme();
  const bg = { primary: c.primarySoft, success: c.successSoft, info: c.infoSoft, lotus: c.lotusSoft, mute: c.surfaceAlt }[tone];
  return <View style={{ width: size, height: size, borderRadius: size * 0.34, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>{children}</View>;
}

export function toneColor(c: ReturnType<typeof useTheme>["c"], tone: Tone) {
  return { primary: c.primaryDeep, success: c.success, info: c.info, lotus: c.lotus, mute: c.mute }[tone];
}

type Props = { icon?: React.ReactNode; tone?: Tone; title: string; sub?: string; right?: React.ReactNode; onPress?: () => void; last?: boolean };

export function ListRow({ icon, tone = "primary", title, sub, right, onPress, last }: Props) {
  const { c } = useTheme();
  const s = useStyles((col) => ({
    row: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: col.line },
    body: { flex: 1 },
  }));
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => [s.row, last && { borderBottomWidth: 0 }, pressed && { opacity: 0.7 }]}>
      {icon ? <IconBadge tone={tone}>{icon}</IconBadge> : null}
      <View style={s.body}>
        <T v="title">{title}</T>
        {sub ? (
          <T v="small" color="mute" numberOfLines={1}>
            {sub}
          </T>
        ) : null}
      </View>
      {right ?? (onPress ? <ChevronRight size={18} color={c.mute} /> : null)}
    </Pressable>
  );
}

export function RowGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
