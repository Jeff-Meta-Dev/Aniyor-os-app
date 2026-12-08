import { Plus } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Avatar, Header, Screen } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { family } from "../../data/yatras";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

export default function FamilyScreen() {
  const { pop } = useNav();
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Family" sub="Register family members together" onBack={pop} />
      <Screen style={{ paddingTop: 20 }}>
        <Card flush>
          {family.map((f, i) => (
            <View key={f.n} style={{ flexDirection: "row", alignItems: "center", paddingLeft: 4 }}>
              <View style={{ flex: 1 }}>
                <ListRow last={i === family.length - 1} icon={<Avatar name={f.n} size={42} />} title={f.n} sub={`${f.r} · age ${f.a}`} onPress={() => {}} />
              </View>
            </View>
          ))}
        </Card>
        <Button label="Add family member" variant="soft" icon={<Plus size={18} color={c.primaryInk} />} style={{ marginTop: 16 }} />
      </Screen>
    </View>
  );
}
