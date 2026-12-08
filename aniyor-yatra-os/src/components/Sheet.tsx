import { useEffect, useRef } from "react";
import { Animated, Pressable, View } from "react-native";
import { useStyles } from "../theme/ThemeProvider";

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const y = useRef(new Animated.Value(400)).current;
  useEffect(() => {
    if (visible) Animated.timing(y, { toValue: 0, duration: 260, useNativeDriver: true }).start();
    else y.setValue(400);
  }, [visible, y]);
  const s = useStyles((c) => ({
    scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.overlay, justifyContent: "flex-end", zIndex: 50 },
    sheet: { backgroundColor: c.surface, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 20, paddingBottom: 36 },
    grab: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: c.line, marginBottom: 16 },
  }));
  if (!visible) return null;
  return (
    <Pressable style={s.scrim} onPress={onClose}>
      <Animated.View style={{ transform: [{ translateY: y }] }}>
        <Pressable onPress={() => {}} style={s.sheet}>
          <View style={s.grab} />
          {children}
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}
