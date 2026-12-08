import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

let n = 0;

type Props = { colors: string[]; horizontal?: boolean; style?: StyleProp<ViewStyle>; children?: React.ReactNode };

export function Gradient({ colors, horizontal, style, children }: Props) {
  const id = `g${(n = (n + 1) % 100000)}`;
  return (
    <View style={[{ overflow: "hidden", zIndex: 0 }, style]}>
      <Svg width="100%" height="100%" style={[StyleSheet.absoluteFill, { zIndex: -1, pointerEvents: "none" }]} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2={horizontal ? "1" : "0"} y2={horizontal ? "0" : "1"}>
            {colors.map((c, i) => (
              <Stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}
