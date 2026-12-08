import { Bell, Bot, FileText, HelpCircle, Info, Settings, User, Users } from "lucide-react-native";
import { View } from "react-native";
import { Card } from "../components/Card";
import { Gradient } from "../components/Gradient";
import { Avatar, Screen } from "../components/Layout";
import { ListRow } from "../components/ListRow";
import { Pill } from "../components/Pill";
import { T } from "../components/Text";
import { useNav, type RouteName } from "../navigation/NavContext";
import { useTheme } from "../theme/ThemeProvider";

export default function MoreScreen() {
  const { push, t } = useNav();
  const { c } = useTheme();
  const items: [typeof User, string, string, RouteName][] = [
    [User, "Profile", "Personal details and preferences", "Profile"],
    [Users, "Family", "Manage family members", "Family"],
    [FileText, "Documents", "ID, tickets, medical forms", "Documents"],
    [Bell, "Notifications", "All updates", "Notifications"],
    [Settings, "Settings", "Language, theme, privacy", "Settings"],
    [HelpCircle, "Help & Support", "FAQs, guides, contact support", "Help"],
  ];
  return (
    <Screen hero>
      <T v="h1" style={{ paddingTop: 24 }}>
        {t("more")}
      </T>
      <Card onPress={() => push("Profile")} style={{ marginTop: 16, flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 26 }}>
        <Avatar name="Govind Das" size={60} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="h3">Govind Das</T>
          <T v="small" color="mute">
            Vrindavan, Uttar Pradesh
          </T>
          <Pill label="Leader" tone="primary" />
        </View>
      </Card>
      <Card flush style={{ marginTop: 14 }}>
        {items.map(([I, title, sub, to]) => (
          <ListRow key={title} icon={<I size={20} color={c.primaryDeep} />} title={title} sub={sub} onPress={() => push(to as "Profile")} />
        ))}
        <ListRow tone="info" icon={<Bot size={20} color={c.info} />} title="Giri (AI Assistant)" sub="Ask questions, get guidance" onPress={() => push("Giri")} />
        <ListRow last tone="mute" icon={<Info size={20} color={c.mute} />} title="About Aniyor" onPress={() => push("About")} />
      </Card>
      <Gradient colors={[c.heroTop, c.primarySoft]} horizontal style={{ marginTop: 14, borderRadius: 22, padding: 16 }}>
        <T v="overline" color="primaryInk">
          One app. One Yatra at a time.
        </T>
        <T v="small" color="primaryInk">
          Plan. Organize. Travel. Experience. Close. Repeat.
        </T>
      </Gradient>
    </Screen>
  );
}
