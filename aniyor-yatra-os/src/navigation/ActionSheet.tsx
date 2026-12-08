import { BedDouble, Bot, Plus, Receipt, Search, Send, UserPlus, X } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { IconBadge } from "../components/ListRow";
import { Sheet } from "../components/Sheet";
import { T } from "../components/Text";
import { useStyles, useTheme } from "../theme/ThemeProvider";
import { useNav, type Pillar } from "./NavContext";

type Action = { I: typeof Plus; l: string; sub: string; go: () => void };

export function ActionSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { stage, push, setTab } = useNav();
  const { c } = useTheme();
  const inside = stage !== "first";
  const ws = (pillar: Pillar) => () => push("Workspace", { pillar });
  const actions: Action[] = inside
    ? [
        { I: UserPlus, l: "Add Participant", sub: "People", go: ws("People") },
        { I: Receipt, l: "Add Expense", sub: "Khata", go: ws("Khata") },
        { I: BedDouble, l: "Add Stay", sub: "Plan", go: ws("Plan") },
        { I: Send, l: "Send Update", sub: "Operate", go: ws("Operate") },
      ]
    : [
        { I: Plus, l: "Create Yatra", sub: "Start planning a new yatra", go: () => push("CreateYatra") },
        { I: Search, l: "Explore Yatras", sub: "Discover and get inspired", go: () => setTab("Discover") },
        { I: Bot, l: "Ask Giri", sub: "Get help and suggestions", go: () => push("Giri") },
      ];
  const s = useStyles((col) => ({
    head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    grid: { gap: 10 },
    item: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 64, padding: 12, borderRadius: 20, backgroundColor: col.bg, borderWidth: 1, borderColor: col.line },
  }));
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={s.head}>
        <View>
          <T v="h2">{inside ? "Inside Vrindavan Yatra" : "Quick actions"}</T>
          <T v="small" color="mute">
            {inside ? "Opens the relevant screen inside your yatra" : "Before selecting a yatra"}
          </T>
        </View>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <X size={20} color={c.text} />
        </Pressable>
      </View>
      <View style={s.grid}>
        {actions.map(({ I, l, sub, go }) => (
          <Pressable key={l} onPress={() => { onClose(); go(); }} style={({ pressed }) => [s.item, pressed && { opacity: 0.7 }]}>
            <IconBadge>
              <I size={20} color={c.primaryDeep} />
            </IconBadge>
            <View>
              <T v="title">{l}</T>
              <T v="caption" color="mute">
                {sub}
              </T>
            </View>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}
