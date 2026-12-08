import { Camera, Check, FileText, MessageCircle, Route, Settings } from "lucide-react-native";
import { View } from "react-native";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { useTheme } from "../../theme/ThemeProvider";

export function MoreTab() {
  const { c } = useTheme();
  const items = [[FileText, "Documents"], [Camera, "Content / Dham"], [FileText, "Reports"], [MessageCircle, "Feedback & memories"], [Route, "Clone / reuse"], [Settings, "Yatra settings"], [Check, "Close Yatra"]] as const;
  return (
    <View>
      <Section title="Manage this yatra" />
      <Card flush>
        {items.map(([I, t], i) => (
          <ListRow key={t} last={i === items.length - 1} icon={<I size={18} color={c.primaryDeep} />} title={t} onPress={() => {}} />
        ))}
      </Card>
    </View>
  );
}
