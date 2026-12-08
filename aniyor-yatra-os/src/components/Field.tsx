import { TextInput, View, type TextInputProps } from "react-native";
import { useStyles, useTheme } from "../theme/ThemeProvider";
import { T } from "./Text";

export function Field({ label, ...rest }: TextInputProps & { label?: string }) {
  const { c } = useTheme();
  const s = useStyles((col) => ({
    input: { minHeight: 52, borderRadius: 16, borderWidth: 1.5, borderColor: col.line, backgroundColor: col.surface, paddingHorizontal: 16, color: col.text, fontSize: 16 },
  }));
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <T v="label" color="mute">
          {label}
        </T>
      ) : null}
      <TextInput placeholderTextColor={c.mute} {...rest} style={[s.input, rest.style, { outlineStyle: "none" } as object]} />
    </View>
  );
}
