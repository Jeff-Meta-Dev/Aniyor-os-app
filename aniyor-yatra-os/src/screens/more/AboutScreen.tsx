import { View } from "react-native";
import { Mandala } from "../../components/Mandala";
import { Header, Screen } from "../../components/Layout";
import { T } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import { useTheme } from "../../theme/ThemeProvider";

export default function AboutScreen() {
  const { pop } = useNav();
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="About Aniyor" onBack={pop} />
      <Screen>
        <View style={{ alignItems: "center", paddingTop: 36, gap: 8 }}>
          <Mandala size={150} opacity={0.5} />
          <T v="h1">Aniyor Yatra OS</T>
          <T color="mute" center>
            Make organizing a spiritual Yatra 10× easier.
          </T>
          <T v="caption" color="mute">
            Version 4.0
          </T>
        </View>
      </Screen>
    </View>
  );
}
