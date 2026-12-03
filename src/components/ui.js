import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, fontSize } from '../config/theme';
import Icon from './Icon';
import { shade } from '../utils/color';

const TONES = {
  primary: colors.primary,
  mint: colors.mint,
  soft: colors.primarySoft,
  lavender: colors.lavender,
  danger: colors.danger,
  no: colors.actionNo,
  yes: colors.actionYes,
  info: colors.actionInfo,
  warn: colors.actionWarn,
};

export function Button({ label, onPress, tone = 'primary', icon, style, disabled, small }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        small && { paddingVertical: 9, paddingHorizontal: 12 },
        { backgroundColor: TONES[tone], opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={small ? 16 : 18} color={colors.ink} stroke={2.4} /> : null}
      <Text style={[s.btnText, small && { fontSize: 13 }]}>{label}</Text>
    </Pressable>
  );
}

export function RoundButton({ icon, onPress, size = 44, bg = colors.primary, iconSize = 22 }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] },
      ]}
    >
      <Icon name={icon} size={iconSize} color={colors.ink} stroke={2.4} />
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon, activeColor }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive, active && activeColor && { backgroundColor: activeColor, borderColor: shade(activeColor, -0.14) }]}>
      {icon ? <Icon name={icon} size={14} color={colors.ink} filled={active} /> : null}
      <Text style={[s.chipText, active && { color: colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.inkSoft}
        {...props}
        style={[s.input, style]}
      />
    </View>
  );
}

export function ProgressBar({ value, color = colors.primary, outlined }) {
  return (
    <View style={[s.barBg, outlined && s.barOutlined]}>
      <View style={[s.barFill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }, outlined && { borderRadius: 0 }]} />
    </View>
  );
}

const s = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
  },
  btnText: { fontSize: fontSize.body, fontWeight: '800', color: colors.ink },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 2,
    borderColor: colors.line,
  },
  chipActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { fontSize: fontSize.small, fontWeight: '700', color: colors.inkSoft },
  fieldLabel: { fontSize: fontSize.small, fontWeight: '700', color: colors.inkSoft, marginBottom: 6, marginLeft: 4 },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: fontSize.body,
    color: colors.ink,
    fontWeight: '600',
  },
  barBg: { height: 10, borderRadius: 5, backgroundColor: colors.line, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  barOutlined: { height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.ink, backgroundColor: colors.bg },
});
