import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { colors } from '../config/theme';

// Kitaplığın altındaki oval halı. Renkleri theme.js'ten gelir.
export default function Rug() {
  const { width: sw } = useWindowDimensions();
  const W = sw - 48;
  const H = 74;
  const cx = W / 2;
  const cy = H / 2;
  return (
    <View style={{ alignItems: 'center', marginTop: 4 }} pointerEvents="none">
      <Svg width={W} height={H}>
        <Ellipse cx={cx} cy={cy} rx={W / 2 - 2} ry={H / 2 - 2} fill={colors.lavender} stroke={colors.ink} strokeOpacity={0.35} strokeWidth={2} />
        <Ellipse cx={cx} cy={cy} rx={W / 2 - 18} ry={H / 2 - 13} fill={colors.primarySoft} stroke={colors.primary} strokeWidth={2.5} strokeDasharray="7 6" />
        <Ellipse cx={cx} cy={cy} rx={W / 2 - 34} ry={H / 2 - 24} fill={colors.sun} opacity={0.85} />
        <Circle cx={cx} cy={cy} r={6} fill={colors.primary} />
        <Circle cx={cx - 26} cy={cy} r={3.5} fill={colors.mint} />
        <Circle cx={cx + 26} cy={cy} r={3.5} fill={colors.mint} />
      </Svg>
    </View>
  );
}
