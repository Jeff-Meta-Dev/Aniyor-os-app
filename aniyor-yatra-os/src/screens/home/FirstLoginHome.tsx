// src/screens/home/FirstLoginHome.tsx
import { ArrowRight, CalendarDays, Clock, Landmark, Map, MapPin, Route, Sparkles, Users, WifiOff } from "lucide-react-native";
import { Image, Pressable, ScrollView, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Gradient } from "../../components/Gradient";
import { Section } from "../../components/Layout";
import { IconBadge } from "../../components/ListRow";
import { T } from "../../components/Text";
import { kshetras } from "../../data/kshetras";
import { IMG } from "../../data/yatras";
import { useNav } from "../../navigation/NavContext";
import { shadow, useStyles, useTheme } from "../../theme/ThemeProvider";

const gestures = [
  { n: 1, l: "Where", I: MapPin },
  { n: 2, l: "How long", I: Clock },
  { n: 3, l: "When", I: CalendarDays },
  { n: 4, l: "Group", I: Users },
];

export function FirstLoginHome() {
  const { push, setTab } = useNav();
  const { c } = useTheme();
  const start = () => push("CreateYatra");
  const s = useStyles((col) => ({
    hero: { height: 300, borderRadius: 30, overflow: "hidden", marginTop: 22, backgroundColor: col.primarySoft, ...shadow(0.18, 24, 10) },
    img: { width: "100%", height: "100%" },
    badge: { position: "absolute", top: 14, left: 14, flexDirection: "row", alignItems: "center", gap: 6, height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.92)" },
    copy: { position: "absolute", left: 20, right: 20, bottom: 18, gap: 4 },
    steps: { flexDirection: "row", gap: 8 },
    step: { flex: 1, alignItems: "center", gap: 6, paddingVertical: 12, borderRadius: 20, backgroundColor: col.surface, borderWidth: 1, borderColor: col.line },
    num: { width: 22, height: 22, borderRadius: 11, backgroundColor: col.navy, alignItems: "center", justifyContent: "center" },
    dham: { width: 186, borderRadius: 22, overflow: "hidden", backgroundColor: col.surface, borderWidth: 1, borderColor: col.line, ...shadow(0.07, 12, 4) },
    dhamImg: { width: "100%", height: 108, backgroundColor: col.primarySoft },
    grid: { flexDirection: "row", gap: 10 },
    tile: { flex: 1, alignItems: "center", gap: 10, paddingVertical: 16, paddingHorizontal: 6 },
    offline: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 26, padding: 14, borderRadius: 20, backgroundColor: col.surfaceAlt },
  }));
  const tiles = [
    { l: "Popular Yatras", I: Landmark, go: () => setTab("Discover") },
    { l: "Itineraries", I: Route, go: () => setTab("Discover") },
    { l: "Places / Dham", I: Map, go: () => push("Places") },
  ];
  return (
    <View>
      {/* Hero */}
      <View style={s.hero}>
        <Image source={{ uri: IMG.vrindavan }} style={s.img} accessibilityLabel="Temple spires of Vrindavan at sunrise" />
        <Gradient colors={["rgba(43,22,8,0)", "rgba(43,22,8,0.92)"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 210 }} />
        <View style={s.badge}>
          <Sparkles size={14} color={c.primaryDeep} />
          <T v="caption" color="primaryInk">
            Kartik Masa · Auspicious now
          </T>
        </View>
        <View style={s.copy}>
          <T v="h2" color="#fff">
            Sculpt your pilgrimage in 4 taps
          </T>
          <T v="small" color="rgba(255,255,255,0.88)" style={{ marginBottom: 10 }}>
            Pick a dham, days, dates and group. We build the sacred itinerary.
          </T>
          <Button label="Start Planning" icon={<ArrowRight size={18} color={c.onPrimary} />} onPress={start} />
        </View>
      </View>
      <T v="caption" color="mute" center style={{ marginTop: 10 }}>
        Takes about 2 minutes · Edit everything later
      </T>

      {/* How it works */}
      <Section title="How it works" />
      <View style={s.steps}>
        {gestures.map(({ n, l, I }) => (
          <Pressable key={l} accessibilityRole="button" accessibilityLabel={`Step ${n}: ${l}`} onPress={start} style={({ pressed }) => [s.step, pressed && { opacity: 0.8 }]}>
            <View style={s.num}>
              <T v="caption" color="#fff" style={{ fontSize: 11 }}>
                {n}
              </T>
            </View>
            <I size={20} color={c.primaryDeep} />
            <T v="caption">{l}</T>
          </Pressable>
        ))}
      </View>

      {/* Popular dham */}
      <Section title="Popular dham" action="See all" onAction={() => push("Places")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 6 }}>
        {kshetras.map((k) => (
          <Pressable key={k.id} accessibilityRole="button" onPress={start} style={({ pressed }) => [s.dham, pressed && { opacity: 0.9 }]}>
            <Image source={{ uri: k.img }} style={s.dhamImg} resizeMode="cover" />
            <View style={{ padding: 12, gap: 2 }}>
              <T v="title" numberOfLines={1}>
                {k.name}
              </T>
              <T v="caption" color="primaryDeep">
                {k.ideal}
              </T>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* Inspiration */}
      <Section title="Or get inspired" />
      <View style={s.grid}>
        {tiles.map(({ l, I, go }) => (
          <Card key={l} onPress={go} style={s.tile}>
            <IconBadge>
              <I size={22} color={c.primaryDeep} />
            </IconBadge>
            <T v="caption" center>
              {l}
            </T>
          </Card>
        ))}
      </View>

      {/* Reassurance */}
      <View style={s.offline}>
        <IconBadge tone="success" size={38}>
          <WifiOff size={18} color={c.success} />
        </IconBadge>
        <View style={{ flex: 1 }}>
          <T v="title">Works even offline</T>
          <T v="small" color="mute">
            Drafts are saved on your device until you are online.
          </T>
        </View>
      </View>
    </View>
  );
}