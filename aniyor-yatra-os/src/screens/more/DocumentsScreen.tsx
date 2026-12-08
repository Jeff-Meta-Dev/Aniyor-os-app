import { FileText, Upload } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Header, Screen } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { Pill } from "../../components/Pill";
import { documents } from "../../data/yatras";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

export default function DocumentsScreen() {
  const { pop } = useNav();
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Documents" sub="Stored securely, shared only with leaders" onBack={pop} />
      <Screen style={{ paddingTop: 20 }}>
        <Card flush>
          {documents.map((d, i) => (
            <ListRow key={d.n} last={i === documents.length - 1} icon={<FileText size={20} color={c.primaryDeep} />} title={d.n} sub={d.sub} right={<Pill label={d.s} tone={d.s === "Pending" ? "danger" : "success"} />} />
          ))}
        </Card>
        <Button label="Upload document" variant="soft" icon={<Upload size={18} color={c.primaryInk} />} style={{ marginTop: 16 }} />
      </Screen>
    </View>
  );
}
