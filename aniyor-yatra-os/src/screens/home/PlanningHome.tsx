import { ArrowRight, BedDouble, CalendarCheck, UserPlus, Wallet, WifiOff } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { IconBadge, ListRow } from "../../components/ListRow";
import { Pill } from "../../components/Pill";
import { Ring } from "../../components/Progress";
import { T } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import { useStyles, useTheme } from "../../theme/ThemeProvider";

export function PlanningHome() {
  const { push, t } = useNav();
  const { c } = useTheme();
  const s = useStyles((col) => ({
    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    mid: { flexDirection: "row", alignItems: "center", gap: 18, marginTop: 18 },
    stats: { flexDirection: "row", gap: 10, marginTop: 14 },
    stat: { flex: 1, backgroundColor: col.surface, borderRadius: 16, padding: 12, alignItems: "center" },
    next: { backgroundColor: col.surface, borderRadius: 16, padding: 12, marginTop: 14, flexDirection: "row", gap: 10, alignItems: "center" },
  }));
  return (
    <View>
      <Card tone="soft" style={{ marginTop: 22, borderRadius: 28 }}>
        <View style={s.head}>
          <View>
            <T v="h2">Vrindavan Yatra</T>
            <T v="small" color="mute">
              12 – 18 Feb 2026 · 19 days to go
            </T>
          </View>
          <Pill label="Planning" />
        </View>
        <View style={s.mid}>
          <Ring value={58} sub="ready" />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="title">7 of 12 milestones</T>
            <T v="small" color="mute">
              Registrations are 12 days ahead of your last yatra.
            </T>
          </View>
        </View>
        <View style={s.stats}>
          {[["42", "registered"], ["8", "pending"], ["3", "key tasks"]].map(([n, l]) => (
            <View key={l} style={s.stat}>
              <T v="h3">{n}</T>
              <T v="caption" color="mute">
                {l}
              </T>
            </View>
          ))}
        </View>
        <View style={s.next}>
          <CalendarCheck size={20} color={c.primaryDeep} />
          <T v="label" style={{ flex: 1 }}>
            Next: Confirm room allocation
          </T>
        </View>
        <Button label={t("openYatra")} icon={<ArrowRight size={18} color={c.onPrimary} />} onPress={() => push("Workspace")} style={{ marginTop: 14 }} />
      </Card>

      <Section title="Quick actions" />
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[
          { l: "Add person", I: UserPlus, p: "People" as const },
          { l: "Add stay", I: BedDouble, p: "Plan" as const },
          { l: "Expense", I: Wallet, p: "Khata" as const },
        ].map(({ l, I, p }) => (
          <Card key={l} onPress={() => push("Workspace", { pillar: p })} style={{ flex: 1, alignItems: "center", gap: 8, paddingVertical: 14, paddingHorizontal: 4 }}>
            <IconBadge>
              <I size={20} color={c.primaryDeep} />
            </IconBadge>
            <T v="caption">{l}</T>
          </Card>
        ))}
      </View>

      <Card flush style={{ marginTop: 16 }}>
        <ListRow tone="mute" last icon={<WifiOff size={18} color={c.mute} />} title="Offline-ready" sub="Itinerary and participants are saved on this device" />
      </Card>
    </View>
  );
}
