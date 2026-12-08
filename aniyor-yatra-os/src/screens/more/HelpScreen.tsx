import { HelpCircle, MessageCircle } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Header, Screen } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

const faqs = ["How do I add a participant?", "How does Khata track payments?", "Can I use the app offline?", "How do I share updates on WhatsApp?"];

export default function HelpScreen() {
  const { pop, push } = useNav();
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Help & Support" onBack={pop} />
      <Screen style={{ paddingTop: 20 }}>
        <Card flush>
          {faqs.map((q, i) => (
            <ListRow key={q} last={i === faqs.length - 1} icon={<HelpCircle size={19} color={c.primaryDeep} />} title={q} onPress={() => {}} />
          ))}
        </Card>
        <Button label="Ask Giri" onPress={() => push("Giri")} icon={<MessageCircle size={18} color={c.onPrimary} />} style={{ marginTop: 16 }} />
      </Screen>
    </View>
  );
}
