import { AlertTriangle, ArrowRight, Megaphone, UserCheck } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Gradient } from "../../components/Gradient";
import { Section } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { Pill } from "../../components/Pill";
import { Progress } from "../../components/Progress";
import { T } from "../../components/Text";
import { agenda } from "../../data/yatras";
import { useNav } from "../../navigation/NavContext";
import { useStyles, useTheme } from "../../theme/ThemeProvider";

export function LiveHome() {
  const { push, t } = useNav();
  const { c } = useTheme();
  const s = useStyles((col) => ({
    banner: { marginTop: 22, borderRadius: 28, padding: 20 },
    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    tools: { flexDirection: "row", gap: 10, marginTop: 16 },
    tool: { flex: 1, backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 16, padding: 12, gap: 4 },
  }));
  const next = agenda.filter((a) => !a.done).slice(0, 3);
  return (
    <View>
      <Gradient colors={[c.night, "#7A3A0A", c.primaryDeep]} style={s.banner}>
        <View style={s.head}>
          <View>
            <T v="h2" color="#fff">
              Vrindavan Yatra
            </T>
            <T v="small" color="rgba(255,255,255,0.8)">
              Day 3 of 5
            </T>
          </View>
          <Pill label="Live" />
        </View>
        <View style={{ marginTop: 16 }}>
          <Progress value={60} />
        </View>
        <View style={s.tools}>
          <View style={s.tool}>
            <UserCheck size={18} color="#fff" />
            <T v="h3" color="#fff">
              86 / 92
            </T>
            <T v="caption" color="rgba(255,255,255,0.8)">
              present
            </T>
          </View>
          <View style={s.tool}>
            <AlertTriangle size={18} color="#FFD8A0" />
            <T v="h3" color="#fff">
              3
            </T>
            <T v="caption" color="rgba(255,255,255,0.8)">
              issues
            </T>
          </View>
          <View style={s.tool}>
            <Megaphone size={18} color="#fff" />
            <T v="h3" color="#fff">
              2
            </T>
            <T v="caption" color="rgba(255,255,255,0.8)">
              updates
            </T>
          </View>
        </View>
      </Gradient>
      <Button label={t("openYatra")} icon={<ArrowRight size={18} color={c.onPrimary} />} onPress={() => push("Workspace", { pillar: "Operate" })} style={{ marginTop: 14 }} />
      <Section title="Next up today" />
      <Card flush>
        {next.map((a, i) => (
          <ListRow key={a.t} last={i === next.length - 1} icon={<T v="caption" color="primaryInk">{a.t}</T>} title={a.h} sub={a.p} />
        ))}
      </Card>
    </View>
  );
}
