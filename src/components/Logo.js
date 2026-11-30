import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

// Book Nook amblemi: kemerli bir "köşe" (nook) içinde üst üste kitaplar ve filiz.
// Tek renk siluet — `color` ve `bg` ile boyanır.
export default function Logo({ size = 180, color = '#FFF4E8', bg = '#F6B8C6' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Path d="M36 182V92a64 64 0 0 1 128 0v90z" fill="none" stroke={color} strokeWidth="7" strokeLinejoin="round" />
      <Path d="M24 182h152" stroke={color} strokeWidth="7" strokeLinecap="round" />
      <Rect x="56" y="152" width="88" height="22" rx="6" fill={color} />
      <Rect x="66" y="128" width="70" height="22" rx="6" fill={color} />
      <Rect x="52" y="104" width="78" height="22" rx="6" fill={color} />
      <Rect x="70" y="160" width="26" height="4" rx="2" fill={bg} />
      <Rect x="80" y="136" width="20" height="4" rx="2" fill={bg} />
      <Rect x="64" y="112" width="24" height="4" rx="2" fill={bg} />
      <Path d="M92 104V86" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <Path d="M92 90C80 88 74 80 76 70c10 0 17 7 16 20z" fill={color} />
      <Path d="M92 86c0-12 7-20 18-20 1 11-6 19-18 20z" fill={color} />
    </Svg>
  );
}
