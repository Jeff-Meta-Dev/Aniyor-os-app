import { Mic, Send, Sparkles } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Header } from "../components/Layout";
import { T } from "../components/Text";
import { useNav } from "../navigation/NavContext";
import { useStyles, useTheme } from "../theme/ThemeProvider";

type Msg = { me: boolean; t: string };

export default function GiriScreen() {
  const { pop } = useNav();
  const { c } = useTheme();
  const [msgs, setMsgs] = useState<Msg[]>([
    { me: false, t: "हरे कृष्ण! मैं गिरि हूँ। Ask me in Hindi, English or your language." },
    { me: true, t: "वृन्दावन यात्रा में कितने लोगों का पैसा बाकी है?" },
    { me: false, t: "12 यात्रियों का ₹32,500 बाकी है। क्या मैं WhatsApp पर रिमाइंडर भेजूँ?" },
  ]);
  const [v, setV] = useState("");
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const send = (text = v) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { me: true, t: text }, { me: false, t: "Understood. I'll prepare this for your review. Nothing changes until you confirm." }]);
    setV("");
  };
  const s = useStyles((col) => ({
    bubble: { maxWidth: "82%", paddingHorizontal: 16, paddingVertical: 11, borderRadius: 22 },
    them: { alignSelf: "flex-start", backgroundColor: col.surface, borderWidth: 1, borderColor: col.line, borderBottomLeftRadius: 6 },
    me: { alignSelf: "flex-end", backgroundColor: col.primary, borderBottomRightRadius: 6 },
    bar: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: col.line, backgroundColor: col.surface },
    input: { flex: 1, height: 46, borderRadius: 23, backgroundColor: col.bg, paddingHorizontal: 18, color: col.text, fontSize: 15 },
    round: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
    chip: { height: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: col.line, backgroundColor: col.surface, justifyContent: "center" },
  }));
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Giri" sub="AI assistant · हिन्दी / English" onBack={pop} right={<View style={[s.round, { backgroundColor: c.infoSoft, marginRight: 8 }]}><Sparkles size={20} color={c.info} /></View>} />
      <ScrollView ref={ref} onContentSizeChange={() => ref.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ padding: 16, gap: 10 }}>
        {msgs.map((m, i) => (
          <View key={i} style={[s.bubble, m.me ? s.me : s.them]}>
            <T color={m.me ? "onPrimary" : "text"}>{m.t}</T>
          </View>
        ))}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, paddingTop: 4 }}>
          {["Send reminders", "Today's schedule", "बस की जानकारी"].map((x) => (
            <Pressable key={x} onPress={() => send(x)} style={s.chip}>
              <T v="label">{x}</T>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={s.bar}>
        <TextInput value={v} onChangeText={setV} onSubmitEditing={() => send()} placeholder="Ask Giri… / गिरि से पूछें…" placeholderTextColor={c.mute} style={[s.input, { outlineStyle: "none" } as object]} />
        <Pressable accessibilityLabel="Voice" style={[s.round, { backgroundColor: c.infoSoft }]}>
          <Mic size={20} color={c.info} />
        </Pressable>
        <Pressable accessibilityLabel="Send" onPress={() => send()} style={[s.round, { backgroundColor: c.primary }]}>
          <Send size={18} color={c.onPrimary} />
        </Pressable>
      </View>
    </View>
  );
}
