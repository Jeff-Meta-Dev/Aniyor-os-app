import { ExternalLink, MapPin, Plus, Search, X } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Linking, Pressable, TextInput, View } from "react-native";
import { Button } from "../components/Button";
import { ChipRow } from "../components/Chip";
import { IconBadge } from "../components/ListRow";
import { Header } from "../components/Layout";
import { Sheet } from "../components/Sheet";
import { T } from "../components/Text";
import { regions, temples, type Temple } from "../data/temples";
import { useNav } from "../navigation/NavContext";
import { useStyles, useTheme } from "../theme/ThemeProvider";

const loc = (t: Temple) => [t.city, t.state, t.country].filter(Boolean).join(", ");

export default function PlacesScreen() {
  const { pop } = useNav();
  const { c } = useTheme();
  const [q, setQ] = useState("");
  const [r, setR] = useState("All");
  const [sel, setSel] = useState<Temple | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const list = temples.filter((t) => (r === "All" || t.region === r) && `${t.name} ${loc(t)}`.toLowerCase().includes(q.toLowerCase()));
  const s = useStyles((col) => ({
    box: { flexDirection: "row", alignItems: "center", gap: 8, height: 50, borderRadius: 16, backgroundColor: col.surface, borderWidth: 1, borderColor: col.line, marginHorizontal: 20, marginTop: 14, marginBottom: 12, paddingHorizontal: 14 },
    item: { flexDirection: "row", gap: 12, padding: 14, borderRadius: 20, backgroundColor: col.surface, borderWidth: 1, borderColor: col.line },
  }));
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Places / Dham" sub={`ISKCON temples · ${list.length} listed`} onBack={pop} />
      <View style={s.box}>
        <Search size={18} color={c.mute} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search temple, city or country" placeholderTextColor={c.mute} style={[{ flex: 1, color: c.text, fontSize: 15 }, { outlineStyle: "none" } as object]} />
        {q ? (
          <Pressable accessibilityLabel="Clear" onPress={() => setQ("")}>
            <X size={16} color={c.mute} />
          </Pressable>
        ) : null}
      </View>
      <ChipRow items={regions} value={r} onChange={setR} />
      <FlatList
        data={list}
        keyExtractor={(t) => t.name}
        contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 60 }}
        ListEmptyComponent={<T color="mute" center>No temples match your search.</T>}
        ListFooterComponent={
          <T v="caption" color="mute" center style={{ marginTop: 8 }}>
            A curated selection, not the full ISKCON directory of 600+ centres.
          </T>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => setSel(item)} style={s.item}>
            <IconBadge>
              <MapPin size={20} color={c.primaryDeep} />
            </IconBadge>
            <View style={{ flex: 1 }}>
              <T v="title">{item.name}</T>
              <T v="small" color="mute">
                {loc(item)}
              </T>
            </View>
          </Pressable>
        )}
      />
      <Sheet visible={!!sel} onClose={() => setSel(null)}>
        {sel && (
          <View style={{ gap: 10 }}>
            <T v="h2">{sel.name}</T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <MapPin size={15} color={c.mute} />
              <T v="small" color="mute">
                {loc(sel)}
              </T>
            </View>
            <T>{sel.note}</T>
            <View style={{ backgroundColor: c.primarySoft, borderRadius: 14, padding: 12 }}>
              <T v="small" color="primaryInk">
                Darshan and aarti timings vary by temple and season. Please confirm locally before you travel.
              </T>
            </View>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
              <Button variant="ghost" label="Maps" icon={<ExternalLink size={16} color={c.text} />} style={{ flex: 1 }} onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${sel.name} ${sel.city} ${sel.country}`)}`)} />
              <Button label={added.includes(sel.name) ? "Added to Yatra" : "Add to Yatra"} icon={<Plus size={18} color={c.onPrimary} />} style={{ flex: 2 }} onPress={() => setAdded((a) => (a.includes(sel.name) ? a : [...a, sel.name]))} />
            </View>
          </View>
        )}
      </Sheet>
    </View>
  );
}
