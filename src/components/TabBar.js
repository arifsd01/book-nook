import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { colors, radius, softShadow } from '../config/theme';
import { TABS } from '../config/settings';
import { strings } from '../config/strings';

// Menü kutusu sabit genişlikte. Pembe kutu ekran kayarken yumuşakça kayar.
// Pasif menüde simge ortada; aktif menüde simge + yazı birlikte ortalanır.
const SLOT = 120;   // bir menünün genişliği
const GAP = 4;      // menüler arası boşluk
const PADX = 6;     // çubuğun iki yan boşluğu
const PADY = 8;     // çubuğun üst/alt boşluğu
const TAB_H = 48;
const ICON = 20;
const ICON_GAP = 6;

// scrollX: sayfa kaydırma değeri (piksel). width: ekran genişliği.
export default function TabBar({ onChange, scrollX, width }) {
  const insets = useSafeAreaInsets();
  const [labelW, setLabelW] = useState({}); // her yazının ölçülen genişliği
  const barW = TABS.length * SLOT + (TABS.length - 1) * GAP + PADX * 2;
  const left = (i) => PADX + i * (SLOT + GAP);
  const pillLeft = scrollX.interpolate({
    inputRange: TABS.map((_, i) => i * width),
    outputRange: TABS.map((_, i) => left(i)),
    extrapolate: 'clamp',
  });

  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={[s.bar, softShadow, { width: barW }]}>
        <Animated.View pointerEvents="none" style={[s.pill, { transform: [{ translateX: pillLeft }] }]} />
        <View style={s.row}>
          {TABS.map((t, i) => {
            const lw = labelW[t.key] || 70;
            const groupW = ICON + ICON_GAP + lw;
            const centerIcon = (SLOT - ICON) / 2;           // pasif: sadece simge ortada
            const activeIcon = (SLOT - groupW) / 2;         // aktif: simge + yazı ortada
            const near = [(i - 1) * width, i * width, (i + 1) * width];
            const iconX = scrollX.interpolate({ inputRange: near, outputRange: [centerIcon, activeIcon, centerIcon], extrapolate: 'clamp' });
            const labelX = Animated.add(iconX, ICON + ICON_GAP);
            const labelOp = scrollX.interpolate({ inputRange: near, outputRange: [0, 1, 0], extrapolate: 'clamp' });
            const iconOp = scrollX.interpolate({ inputRange: near, outputRange: [0.55, 1, 0.55], extrapolate: 'clamp' });
            return (
              <Pressable key={t.key} onPress={() => onChange(t.key)} style={[s.tab, { width: SLOT }]}>
                <Animated.View style={[s.icon, { transform: [{ translateX: iconX }], opacity: iconOp }]}>
                  <Icon name={t.icon} size={ICON} color={colors.ink} filled={false} stroke={2.2} />
                </Animated.View>
                <Animated.Text
                  onLayout={(e) => {
                    const w = Math.ceil(e.nativeEvent.layout.width);
                    if (w && labelW[t.key] !== w) setLabelW((p) => ({ ...p, [t.key]: w }));
                  }}
                  style={[s.label, { transform: [{ translateX: labelX }], opacity: labelOp }]}
                  numberOfLines={1}
                >
                  {strings[t.label] || t.label}
                </Animated.Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: PADY,
    paddingHorizontal: PADX,
  },
  pill: {
    position: 'absolute',
    left: 0,
    top: PADY,
    width: SLOT,
    height: TAB_H,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  row: { flexDirection: 'row', gap: GAP },
  tab: { height: TAB_H },
  icon: { position: 'absolute', left: 0, top: (TAB_H - ICON) / 2, width: ICON, height: ICON },
  label: { position: 'absolute', left: 0, top: (TAB_H - 16) / 2, fontSize: 12.5, lineHeight: 16, fontWeight: '800', color: colors.ink },
});
