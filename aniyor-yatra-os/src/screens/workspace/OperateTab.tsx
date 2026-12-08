import { Check, CircleCheck, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { Linking, TextInput, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { T } from "../../components/Text";
import { agenda } from "../../data/yatras";
import { useStyles, useTheme } from "../../theme/ThemeProvider";

export function OperateTab() {
  const { c } = useTheme();
  const [done, setDone] = useState<Record<string, boolean>>({ "04:30": true, "07:00": true });
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);
  const s = useStyles((col) => ({
    input: { minHeight: 84, borderRadius: 16, backgroundColor: col.bg, padding: 14, color: col.text, fontSize: 15, textAlignVertical: "top" },
  }));
  return (
    <View>
      <Section title="Today's agenda" />
      <Card flush>
        {agenda.map((a, i) => (
          <ListRow
            key={a.t}
            last={i === agenda.length - 1}
            tone={done[a.t] ? "success" : "primary"}
            icon={done[a.t] ? <Check size={18} color={c.success} /> : <T v="caption" color="primaryInk" style={{ fontSize: 11 }}>{a.t}</T>}
            title={a.h}
            sub={a.p}
            right={<T v="caption" color="mute">{done[a.t] ? "Done" : "Tap to mark"}</T>}
            onPress={() => setDone((d) => ({ ...d, [a.t]: !d[a.t] }))}
          />
        ))}
      </Card>
      <Section title="Announcement" />
      <Card>
        <TextInput multiline value={msg} onChangeText={(v) => { setMsg(v); setReady(false); }} placeholder="Bus 2 leaves at 9:30 from the main gate…" placeholderTextColor={c.mute} style={[s.input, { outlineStyle: "none" } as object]} />
        <Button
          label="Share on WhatsApp"
          icon={<MessageCircle size={18} color={c.onPrimary} />}
          style={{ marginTop: 12 }}
          onPress={() => {
            if (!msg.trim()) return;
            setReady(true);
            Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
          }}
        />
        {ready && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 }}>
            <CircleCheck size={16} color={c.success} />
            <T v="small" color="success">
              Opened WhatsApp with your message
            </T>
          </View>
        )}
      </Card>
    </View>
  );
}
