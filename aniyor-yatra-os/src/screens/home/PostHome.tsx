import { ArrowRight, Camera, MessageSquareHeart, Sparkles } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { IconBadge } from "../../components/ListRow";
import { Pill } from "../../components/Pill";
import { T } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

export function PostHome() {
  const { push, t } = useNav();
  const { c } = useTheme();
  const stats = [
    { I: Camera, n: "126", l: "photos", tone: "info" as const },
    { I: MessageSquareHeart, n: "42", l: "responses", tone: "lotus" as const },
    { I: Sparkles, n: "6", l: "learnings", tone: "success" as const },
  ];
  return (
    <View>
      <Card style={{ marginTop: 22, borderRadius: 28 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <T v="h2">Vrindavan Yatra</T>
            <T v="small" color="mute">
              Completed · 2 days ago
            </T>
          </View>
          <Pill label="Past" />
        </View>
        <View style={{ backgroundColor: c.dangerSoft, borderRadius: 18, padding: 14, marginTop: 16 }}>
          <T v="overline" color="danger">
            Outstanding to reconcile
          </T>
          <T v="hero" color="danger">
            ₹12,450
          </T>
          <T v="small" color="mute">
            from 6 participants · tap Khata to settle
          </T>
        </View>
        <Button label="Reconcile in Khata" variant="soft" onPress={() => push("Workspace", { pillar: "Khata" })} style={{ marginTop: 12 }} />
      </Card>
      <Section title="Memories & feedback" />
      <View style={{ flexDirection: "row", gap: 10 }}>
        {stats.map(({ I, n, l, tone }) => (
          <Card key={l} style={{ flex: 1, alignItems: "center", gap: 6, paddingHorizontal: 4 }}>
            <IconBadge tone={tone}>
              <I size={20} color={c[tone]} />
            </IconBadge>
            <T v="h3">{n}</T>
            <T v="caption" color="mute">
              {l}
            </T>
          </Card>
        ))}
      </View>
      <Button label={t("openYatra")} variant="ghost" icon={<ArrowRight size={18} color={c.text} />} onPress={() => push("Workspace")} style={{ marginTop: 16 }} />
    </View>
  );
}
