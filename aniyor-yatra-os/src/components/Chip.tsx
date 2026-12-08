import { Pressable, ScrollView, type StyleProp, type ViewStyle } from "react-native";
import { useStyles } from "../theme/ThemeProvider";
import { T } from "./Text";

export function Chip({ label, selected, onPress, style }: { label: string; selected?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const s = useStyles((c) => ({
    chip: { height: 36, paddingHorizontal: 12, borderRadius: 18, justifyContent: "center", backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
    on: { backgroundColor: c.primarySoft, borderColor: c.primary },
  }));
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.chip, selected && s.on, style]}>
      <T v="label" color={selected ? "primaryDeep" : "mute"}>{label}</T>
    </Pressable>
  );
}

export function ChipRow({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  const s = useStyles((c) => ({
    row: { gap: 8, paddingHorizontal: 20 },
    chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: "center", backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
    on: { backgroundColor: c.primary, borderColor: c.primary },
  }));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row} style={{ flexGrow: 0 }}>
      {items.map((i) => (
        <Pressable key={i} accessibilityRole="button" onPress={() => onChange(i)} style={[s.chip, value === i && s.on]}>
          <T v="label" color={value === i ? "onPrimary" : "mute"}>
            {i}
          </T>
        </Pressable>
      ))}
    </ScrollView>
  );
}
