import React, { useEffect, useRef } from 'react';
import { Animated, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AVATARS } from '../config/avatars';
import { colors, radius } from '../config/theme';
import { strings } from '../config/strings';

// Profil resmi seçici: ortada açılan, 5×2 daire ızgarası.
export default function AvatarPicker({ visible, value, onPick, onClose }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: false }).start();
  }, [visible]);

  const leave = (cb) =>
    Animated.timing(anim, { toValue: 0, duration: 170, useNativeDriver: false }).start(() => cb && cb());

  const fade = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const lift = anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={() => leave(onClose)}>
      <View style={s.root}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity: fade }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => leave(onClose)} />
        </Animated.View>
        <Animated.View style={[s.card, { opacity: fade, transform: [{ translateY: lift }, { scale }] }]}>
          <Text style={s.heading}>{strings.avatarTitle}</Text>
          <View style={s.grid}>
            {AVATARS.map((src, i) => (
              <Pressable key={i} onPress={() => leave(() => onPick(i))} style={s.cell}>
                <View style={[s.ring, i === value && s.ringOn]}>
                  <Image source={src} style={s.img} fadeDuration={0} />
                </View>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 18 },
  heading: { fontSize: 20, fontWeight: '900', color: colors.ink, marginBottom: 14, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '20%', padding: 4 },
  ring: { aspectRatio: 1, borderRadius: 999, borderWidth: 3, borderColor: 'transparent', overflow: 'hidden' },
  ringOn: { borderColor: colors.primary },
  img: { width: '100%', height: '100%', borderRadius: 999 },
});
