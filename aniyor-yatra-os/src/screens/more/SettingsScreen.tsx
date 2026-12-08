import { Moon } from "lucide-react-native";
import { Pressable, Switch, View } from "react-native";
import { Card } from "../../components/Card";
import { Header, Screen, Section } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { T } from "../../components/Text";
import { languages } from "../../i18n/strings";
import { useNav } from "../../navigation/NavContext";
import { useStyles, useTheme } from "../../theme/ThemeProvider";

export default function SettingsScreen() {
  const { pop, lang, setLang } = useNav();
  const { c, isDark, setDark } = useTheme();
  const s = useStyles((col) => ({
    lang: { flex: 1, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: col.line, backgroundColor: col.surface },
    on: { borderColor: col.primary, backgroundColor: col.primarySoft },
  }));
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Settings" onBack={pop} />
      <Screen>
        <Section title="Language" />
        <View style={{ flexDirection: "row", gap: 10 }}>
          {languages.map((l) => (
            <Pressable key={l.code} onPress={() => setLang(l.code)} style={[s.lang, lang === l.code && s.on]}>
              <T v="title" color={lang === l.code ? "primaryInk" : "text"}>
                {l.label}
              </T>
            </Pressable>
          ))}
        </View>
        <T v="caption" color="mute" style={{ marginTop: 8 }}>
          More regional languages are coming. Devanagari renders with Mukta.
        </T>
        <Section title="Appearance" />
        <Card flush>
          <ListRow last icon={<Moon size={20} color={c.primaryDeep} />} title="Dark mode" sub="Easier on the eyes at night" right={<Switch value={isDark} onValueChange={setDark} trackColor={{ true: c.primary }} />} />
        </Card>
      </Screen>
    </View>
  );
}
