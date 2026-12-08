import { Bed, Bus, Gift, HandHeart, Heart, Search, UtensilsCrossed } from "lucide-react-native";
import { Image, Pressable, ScrollView, View } from "react-native";
import { Card } from "../components/Card";
import { Gradient } from "../components/Gradient";
import { Screen, Section } from "../components/Layout";
import { ListRow } from "../components/ListRow";
import { T } from "../components/Text";
import { IMG, services, yatras } from "../data/yatras";
import { useNav } from "../navigation/NavContext";
import { shadow, useStyles, useTheme } from "../theme/ThemeProvider";

const svc = [Bed, Bus, UtensilsCrossed, HandHeart, Gift];

export default function DiscoverScreen() {
  const { push, t } = useNav();
  const { c } = useTheme();
  const s = useStyles((col) => ({
    search: { flexDirection: "row", alignItems: "center", gap: 10, height: 52, borderRadius: 18, backgroundColor: col.surface, borderWidth: 1, borderColor: col.line, paddingHorizontal: 16, marginTop: 16 },
    feat: { width: 260, height: 180, borderRadius: 24, overflow: "hidden", backgroundColor: col.primarySoft, ...shadow(0.15, 18, 8) },
    featCopy: { position: "absolute", left: 16, right: 16, bottom: 14 },
    cats: { flexDirection: "row", gap: 10, marginTop: 18 },
  }));
  const cats = [
    { k: "Yatras", d: "Open to join", img: IMG.vrindavan, go: () => {} },
    { k: "Itineraries", d: "Ideas", img: IMG.mayapur, go: () => {} },
    { k: "Places / Dham", d: "Temples", img: IMG.puri, go: () => push("Places") },
  ];
  return (
    <Screen hero>
      <T v="h1" style={{ paddingTop: 24 }}>
        {t("discover")}
      </T>
      <T v="small" color="mute">
        {t("discoverSub")}
      </T>
      <View style={s.search}>
        <Search size={18} color={c.mute} />
        <T color="mute">Search yatras, dhams, services</T>
      </View>

      <View style={s.cats}>
        {cats.map((x) => (
          <Pressable key={x.k} onPress={x.go} style={{ flex: 1 }}>
            <Image source={{ uri: x.img }} style={{ height: 96, borderRadius: 20, backgroundColor: c.primarySoft }} />
            <T v="label" style={{ marginTop: 8 }}>
              {x.k}
            </T>
            <T v="caption" color="mute">
              {x.d}
            </T>
          </Pressable>
        ))}
      </View>

      <Section title="Open yatras to join" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 14, paddingRight: 20 }} style={{ marginHorizontal: -20, paddingLeft: 20 }}>
        {yatras.slice(0, 3).map((y) => (
          <View key={y.id} style={s.feat}>
            <Image source={{ uri: y.img }} style={{ width: "100%", height: "100%" }} />
            <Gradient colors={["rgba(43,22,8,0)", "rgba(43,22,8,0.85)"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110 }} />
            <View style={s.featCopy}>
              <T v="h3" color="#fff">
                {y.name}
              </T>
              <T v="caption" color="rgba(255,255,255,0.85)">
                {y.dates} · {y.people} joining
              </T>
            </View>
          </View>
        ))}
      </ScrollView>

      <Section title="Explore services for your Yatra" />
      <Card flush>
        {services.map((x, i) => {
          const I = svc[i];
          return <ListRow key={x.k} last={i === services.length - 1} icon={<I size={20} color={c.primaryDeep} />} title={x.k} sub={x.d} onPress={() => {}} />;
        })}
      </Card>
      <Card tone="alt" style={{ marginTop: 14, flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: c.lotusSoft }}>
        <Heart size={24} color={c.lotus} />
        <View style={{ flex: 1 }}>
          <T v="title">Add to Yatra</T>
          <T v="small" color="mute">
            From any listing, add it to a specific Yatra.
          </T>
        </View>
      </Card>
    </Screen>
  );
}
