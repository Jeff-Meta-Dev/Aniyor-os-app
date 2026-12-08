import { View } from "react-native";
import { Card } from "../../components/Card";
import { Header, Avatar, Section } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { Screen } from "../../components/Layout";
import { T } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

export default function ProfileScreen() {
  const { pop, user } = useNav();
  const { c } = useTheme();
  const fields: [string, string][] = [
    ["Mobile", user?.phone || "Not provided"],
    ...(user?.age ? [["Age", String(user.age)] as [string, string]] : []),
    [
      "Location",
      [user?.location?.city, user?.location?.state].filter(Boolean).join(", ") ||
        "Not provided",
    ],
    [
      "Travel preferences",
      user?.travelPreference?.length
        ? user.travelPreference.join(", ")
        : "Not provided",
    ],
  ];
  const name = user?.fullName || "Yatri";
  const roleLabel =
    user?.role === "yatri-leader"
      ? "Yatra Leader"
      : user?.role === "vendor"
        ? "Vendor"
        : user?.role === "admin"
          ? "Administrator"
          : "Yatri";

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Profile" onBack={pop} />
      <Screen>
        <View style={{ alignItems: "center", paddingTop: 24, gap: 6 }}>
          <Avatar name={name} size={92} />
          <T v="h2">{name}</T>
          <T v="small" color="mute">
            {roleLabel}
          </T>
        </View>
        <Section title="Personal details" />
        <Card flush>
          {fields.map(([k, v], i) => (
            <ListRow key={k} last={i === fields.length - 1} title={v} sub={k} />
          ))}
        </Card>
        <T v="caption" color="mute" style={{ marginTop: 10 }}>
          Medical and ID details are visible only to leaders of yatras you join.
        </T>
      </Screen>
    </View>
  );
}
