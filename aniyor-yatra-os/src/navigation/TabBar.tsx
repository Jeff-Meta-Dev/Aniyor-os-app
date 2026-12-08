import { Compass, Home, ListChecks, MoreHorizontal, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { Gradient } from "../components/Gradient";
import { T } from "../components/Text";
import { shadow, useStyles, useTheme } from "../theme/ThemeProvider";
import { useNav, type Tab } from "./NavContext";

const tabs: [Tab, "home" | "discover" | "myYatras" | "more", typeof Home][] = [
  ["Home", "home", Home], ["Discover", "discover", Compass], ["MyYatras", "myYatras", ListChecks], ["More", "more", MoreHorizontal],
];

export function TabBar({ onAction }: { onAction: () => void }) {
  const { tab, setTab, t } = useNav();
  const { c } = useTheme();
  const s = useStyles((col) => ({
    bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 6, paddingBottom: 8, backgroundColor: col.surface, borderTopWidth: 1, borderTopColor: col.line },
    item: { flex: 1, minHeight: 58, alignItems: "center", justifyContent: "center", gap: 3 },
    mid: { width: 78, alignItems: "center" },
    fab: { width: 60, height: 60, borderRadius: 30, marginTop: -30, alignItems: "center", justifyContent: "center", borderWidth: 5, borderColor: col.surface, ...shadow(0.4, 16, 8, col.primaryDeep) },
  }));
  const item = ([k, label, I]: (typeof tabs)[number]) => (
    <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k)} style={s.item}>
      <I size={22} color={tab === k ? c.primaryDeep : c.mute} strokeWidth={tab === k ? 2.4 : 1.8} />
      <T v="caption" color={tab === k ? "primaryInk" : "mute"} style={{ fontSize: 11 }}>
        {t(label)}
      </T>
    </Pressable>
  );
  return (
    <View style={s.bar}>
      {tabs.slice(0, 2).map(item)}
      <View style={s.mid}>
        <Pressable accessibilityLabel="Actions" onPress={onAction}>
          <Gradient colors={[c.gold, c.primary, c.primaryDeep]} style={s.fab}>
            <Plus size={28} color="#fff" />
          </Gradient>
        </Pressable>
      </View>
      {tabs.slice(2).map(item)}
    </View>
  );
}
