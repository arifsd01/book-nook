import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors } from '../config/theme';

// Oturan küçük tavşan, tek parça siluet ("buradayım").
// Parçalar önce çizgili çizilir, sonra iç dolgularla kafa-gövde arasındaki çizgiler silinir.
export default function Bunny({ size = 30, wave = false }) {
  const ink = colors.ink;
  const W = '#FFFFFF';
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {/* arkada kalanlar: kuyruk, ayaklar, kalkık el */}
      <Circle cx="25" cy="25.5" r="2.6" fill={W} stroke={ink} strokeWidth="1.3" />
      <Ellipse cx="11.5" cy="29.6" rx="3" ry="1.5" fill={W} stroke={ink} strokeWidth="1.3" />
      <Ellipse cx="20.5" cy="29.6" rx="3" ry="1.5" fill={W} stroke={ink} strokeWidth="1.3" />
      {wave ? (
        <Ellipse cx="25.6" cy="16.4" rx="2.3" ry="5.4" fill={W} stroke={ink} strokeWidth="1.3" transform="rotate(22 25.6 16.4)" />
      ) : null}

      {/* kulaklar */}
      <Ellipse cx="11.5" cy="7" rx="2.8" ry="6.5" fill={W} stroke={ink} strokeWidth="1.4" />
      <Ellipse cx="20.5" cy="7" rx="2.8" ry="6.5" fill={W} stroke={ink} strokeWidth="1.4" />
      <Ellipse cx="11.5" cy="7.5" rx="1.1" ry="4" fill={colors.primarySoft} />
      <Ellipse cx="20.5" cy="7.5" rx="1.1" ry="4" fill={colors.primarySoft} />

      {/* gövde + kafa */}
      <Ellipse cx="16" cy="24" rx="8.5" ry="6.6" fill={W} stroke={ink} strokeWidth="1.4" />
      <Circle cx="16" cy="15.5" r="6.6" fill={W} stroke={ink} strokeWidth="1.4" />
      {/* iç dolgu: aradaki çizgileri siler → tek parça */}
      <Ellipse cx="16" cy="24" rx="7.8" ry="5.9" fill={W} />
      <Circle cx="16" cy="15.5" r="5.9" fill={W} />

      {/* yüz */}
      <Circle cx="13.4" cy="15" r="0.95" fill={ink} />
      <Circle cx="18.6" cy="15" r="0.95" fill={ink} />
      <Circle cx="16" cy="17.6" r="0.9" fill={colors.primary} />

      {wave ? (
        <Path d="M29.6 6.6q2 1.4 1.6 3.8M27.2 4.6q1.4.6 1.8 2" stroke={ink} strokeWidth="1.1" strokeLinecap="round" fill="none" />
      ) : null}
    </Svg>
  );
}
