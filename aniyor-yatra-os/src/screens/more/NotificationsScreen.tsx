import { Bell } from "lucide-react-native";
import { View } from "react-native";
import { Card } from "../../components/Card";
import { Header, Screen } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { notifications } from "../../data/yatras";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

export default function NotificationsScreen() {
  const { pop, push } = useNav();
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Notifications" onBack={pop} />
      <Screen style={{ paddingTop: 20 }}>
        <Card flush>
          {notifications.map((n, i) => (
            <ListRow key={n.id} last={i === notifications.length - 1} tone={n.tone} icon={<Bell size={19} color={c[n.tone]} />} title={n.t} sub={n.s} onPress={() => push("Workspace")} />
          ))}
        </Card>
      </Screen>
    </View>
  );
}
