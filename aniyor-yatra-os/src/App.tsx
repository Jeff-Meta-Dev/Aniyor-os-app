import { StatusBar, View } from "react-native";
import { NavProvider } from "./navigation/NavContext";
import { RootNavigator } from "./navigation/RootNavigator";
import { ThemeProvider, useTheme } from "./theme/ThemeProvider";
import { useAppFonts } from "./theme/useAppFonts";

function Shell() {
  const { c, isDark } = useTheme();
  const ready = useAppFonts();
  if (!ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, width: "100%", maxWidth: 430, alignSelf: "center", overflow: "hidden" }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <RootNavigator />
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <NavProvider>
        <Shell />
      </NavProvider>
    </ThemeProvider>
  );
}
