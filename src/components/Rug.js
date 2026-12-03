import React from 'react';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { colors } from '../config/theme';

// Kitaplığın altındaki oval halı (kitaplığın ayakları üstüne basar). Renkleri theme.js'ten gelir.
export default function Rug({ width, height }) {
  const W = width;
  const H = height;
  const cx = W / 2;
  const cy = H / 2;
  return (
    <Svg width={W} height={H}>
      <Ellipse cx={cx} cy={cy + 5} rx={W / 2 - 2} ry={H / 2 - 4} fill="#5A3A22" opacity={0.16} />
      <Ellipse cx={cx} cy={cy} rx={W / 2 - 2} ry={H / 2 - 4} fill={colors.lavender} stroke={colors.ink} strokeOpacity={0.3} strokeWidth={2} />
      <Ellipse cx={cx} cy={cy} rx={W / 2 - 22} ry={H / 2 - 17} fill={colors.primarySoft} stroke={colors.primary} strokeWidth={2.5} strokeDasharray="8 7" />
      <Ellipse cx={cx} cy={cy} rx={W / 2 - 46} ry={H / 2 - 32} fill={colors.sun} opacity={0.85} />
      <Circle cx={cx} cy={cy} r={7} fill={colors.primary} />
      <Circle cx={cx - 34} cy={cy} r={4} fill={colors.mint} />
      <Circle cx={cx + 34} cy={cy} r={4} fill={colors.mint} />
    </Svg>
  );
}
