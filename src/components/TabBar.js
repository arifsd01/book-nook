import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { colors, radius, softShadow } from '../config/theme';
import { TABS } from '../config/settings';
import { strings } from '../config/strings';

export default function TabBar({ active, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={[s.bar, softShadow]}>
        {TABS.map((t) => {
          const on = t.key === active;
          return (
            <Pressable key={t.key} onPress={() => onChange(t.key)} style={[s.tab, on && s.tabOn]}>
              <Icon name={t.icon} size={22} color={colors.ink} filled={false} stroke={on ? 2.4 : 2} />
              {on ? <Text style={s.label}>{strings[t.label] || t.label}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: 8,
    gap: 6,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    opacity: 0.55,
  },
  tabOn: { backgroundColor: colors.primarySoft, opacity: 1 },
  label: { fontSize: 14, fontWeight: '800', color: colors.ink },
});
