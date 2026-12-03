import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Button } from './ui';
import { colors, radius, softShadow } from '../config/theme';

// Ortada çıkan küçük onay penceresi. Açık bir kitabın üstünde de çalışır (BookOpen overlay).
export default function ConfirmBox({ title, text, yesLabel, noLabel, onYes, onNo }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  }, []);
  const fade = a.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const lift = a.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.root, { opacity: fade, backgroundColor: colors.overlay }]}>
      <Animated.View style={[s.card, softShadow, { transform: [{ translateY: lift }, { scale }] }]}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.text}>{text}</Text>
        <View style={s.row}>
          <Button label={noLabel} tone="soft" onPress={onNo} style={{ flex: 1 }} />
          <Button label={yesLabel} tone="mint" icon="check" onPress={onYes} style={{ flex: 1 }} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { justifyContent: 'center', padding: 24 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22 },
  title: { fontSize: 20, fontWeight: '900', color: colors.ink, marginBottom: 8 },
  text: { fontSize: 15, fontWeight: '700', color: colors.inkSoft, lineHeight: 22 },
  row: { flexDirection: 'row', gap: 10, marginTop: 18 },
});
