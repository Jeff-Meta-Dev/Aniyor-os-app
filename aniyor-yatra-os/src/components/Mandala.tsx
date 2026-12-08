import Svg, { Circle, G, Path } from "react-native-svg";

export function Mandala({ size = 220, color = "#E07B12", opacity = 0.14 }: { size?: number; color?: string; opacity?: number }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <Svg width={size} height={size} viewBox="-100 -100 200 200" opacity={opacity}>
      <G fill="none" stroke={color} strokeWidth={1.2}>
        {petals.map((a) => (
          <Path key={a} rotation={a} d="M0 -92 C 18 -66, 18 -38, 0 -14 C -18 -38, -18 -66, 0 -92 Z" />
        ))}
        {petals.map((a) => (
          <Path key={`i${a}`} rotation={a + 15} d="M0 -62 C 10 -48, 10 -34, 0 -22 C -10 -34, -10 -48, 0 -62 Z" />
        ))}
        <Circle r={96} />
        <Circle r={10} />
      </G>
    </Svg>
  );
}
