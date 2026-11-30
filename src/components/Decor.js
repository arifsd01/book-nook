import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { colors } from '../config/theme';

// Rafta boşluk kalınca konan küçük "nook" süsleri.
const KINDS = ['plant', 'mug', 'candle', 'frame'];

export default function Decor({ index = 0, size = 38 }) {
  const kind = KINDS[index % KINDS.length];
  const ink = colors.ink;
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 40 44">
      {kind === 'plant' && (
        <>
          <Path d="M20 28C20 18 14 14 7 14c0 8 6 13 13 14z" fill={colors.mint} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M20 28c0-12 6-18 14-18 0 11-6 17-14 18z" fill="#CBEFAE" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M9 28h22l-3 14H12z" fill={colors.primary} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        </>
      )}
      {kind === 'mug' && (
        <>
          <Path d="M14 12c-2-3 2-4 0-8M21 12c-2-3 2-4 0-8" stroke={ink} strokeWidth="2" strokeLinecap="round" fill="none" />
          <Rect x="7" y="17" width="21" height="23" rx="6" fill={colors.sun} stroke={ink} strokeWidth="2" />
          <Path d="M28 22h2.5a4.5 4.5 0 0 1 0 12H28" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === 'candle' && (
        <>
          <Path d="M20 4c4.5 5 4.5 8 0 10-4.5-2-4.5-5 0-10z" fill={colors.sun} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <Rect x="13" y="18" width="14" height="22" rx="4" fill={colors.lavender} stroke={ink} strokeWidth="2" />
          <Path d="M20 14v4" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {kind === 'frame' && (
        <>
          <Rect x="6" y="8" width="28" height="32" rx="7" fill={colors.sky} stroke={ink} strokeWidth="2" />
          <Path d="M20 31s-6-3.6-6-8a3.4 3.4 0 0 1 6-2.1A3.4 3.4 0 0 1 26 23c0 4.4-6 8-6 8z" fill={colors.primary} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        </>
      )}
    </Svg>
  );
}
