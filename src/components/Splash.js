import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import Logo from './Logo';
import { colors } from '../config/theme';
import { APP_NAME, SPLASH_MS } from '../config/settings';

export default function Splash({ ready, onDone }) {
  const intro = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [minDone, setMinDone] = useState(false);

  useEffect(() => {
    Animated.timing(intro, { toValue: 1, duration: 900, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
    const t = setTimeout(() => setMinDone(true), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (minDone && ready) {
      Animated.timing(fade, { toValue: 0, duration: 450, useNativeDriver: true }).start(() => onDone());
    }
  }, [minDone, ready]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.wrap, { opacity: fade }]} pointerEvents="auto">
      <Animated.View style={{ alignItems: 'center', opacity: intro, transform: [{ scale: intro.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <Logo size={190} color={colors.splashInk} bg={colors.splash} />
        <Text style={s.name}>{APP_NAME}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: colors.splash, alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  name: { marginTop: 18, fontSize: 38, fontWeight: '900', color: colors.splashInk, letterSpacing: 1 },
});
