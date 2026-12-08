import { Bell } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { Avatar, Screen } from "../../components/Layout";
import { T } from "../../components/Text";
import { useNav, type Stage } from "../../navigation/NavContext";
import { useStyles, useTheme } from "../../theme/ThemeProvider";
import { FirstLoginHome } from "./FirstLoginHome";
import { LiveHome } from "./LiveHome";
import { PlanningHome } from "./PlanningHome";
import { PostHome } from "./PostHome";

const stages: [Stage, string][] = [["first", "First login"], ["planning", "Planning"], ["live", "Live"], ["post", "Post"]];

export default function HomeScreen() {
  const { stage, setStage, push, t } = useNav();
  const { c } = useTheme();
  const s = useStyles((col) => ({
    top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 20 },
    bell: { width: 44, height: 44, borderRadius: 22, backgroundColor: col.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: col.line },
    seg: { flexDirection: "row", backgroundColor: col.surfaceAlt, borderRadius: 16, padding: 4, marginTop: 18 },
    segItem: { flex: 1, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    segOn: { backgroundColor: col.surface },
  }));
  const title = { first: "firstTitle", planning: "planningTitle", live: "liveTitle", post: "postTitle" }[stage] as Parameters<typeof t>[0];
  return (
    <Screen hero>
      <View style={s.top}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Pressable onPress={() => push("Profile")}>
            <Avatar name="Govind Das" size={44} />
          </Pressable>
          <T v="label" color="primaryInk">
            {t("hello")} 🙏
          </T>
        </View>
        <Pressable accessibilityLabel="Notifications" onPress={() => push("Notifications")} style={s.bell}>
          <Bell size={20} color={c.text} />
        </Pressable>
      </View>
      <T v="hero" style={{ marginTop: 18 }}>
        {t(title)}
      </T>
      <View style={s.seg}>
        {stages.map(([k, l]) => (
          <Pressable key={k} onPress={() => setStage(k)} style={[s.segItem, stage === k && s.segOn]}>
            <T v="caption" color={stage === k ? "text" : "mute"}>
              {l}
            </T>
          </Pressable>
        ))}
      </View>
      {stage === "first" && <FirstLoginHome />}
      {stage === "planning" && <PlanningHome />}
      {stage === "live" && <LiveHome />}
      {stage === "post" && <PostHome />}
    </Screen>
  );
}
