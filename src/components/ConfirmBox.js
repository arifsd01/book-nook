import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Button } from './ui';
import Icon from './Icon';
import { colors, radius, softShadow } from '../config/theme';

// Ortada çıkan küçük onay penceresi. Açık bir kitabın üstünde de çalışır (BookOpen overlay).
// animateOut: kapanırken de animasyon oynar. successTitle: "Evet"e basınca aynı pencerede bu mesaj gösterilir, sonra pencere kapanır.
export default function ConfirmBox({ title, text, yesLabel, noLabel, onYes, onNo, onDone, animateOut, successTitle, yesIcon = 'check' }) {
  const a = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  const sa = useRef(new Animated.Value(0)).current; // başarı mesajı animasyonu
  const leave = (cb) => {
    if (!animateOut) return cb && cb();
    Animated.timing(a, { toValue: 0, duration: 190, useNativeDriver: false }).start(() => cb && cb());
  };
  const yes = () => {
    if (successTitle) {
      setDone(true);
      sa.setValue(0);
      Animated.spring(sa, { toValue: 1, friction: 6, tension: 90, useNativeDriver: false }).start();
      onYes && onYes();
      setTimeout(() => leave(onDone || onNo), 1900);
    } else if (animateOut === 'no') onYes && onYes(); // 'no': yalnızca Vazgeç animasyonla kapanır
    else leave(onYes);
  };
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  }, []);
  const fade = a.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const lift = a.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.root, { opacity: fade, backgroundColor: colors.overlay }]}>
      <Animated.View style={[s.card, softShadow, { transform: [{ translateY: lift }, { scale }] }]}>
        {done ? (
          <View style={{ alignItems: 'center', paddingVertical: 14 }}>
            <Animated.View style={[s.okDot, { transform: [{ scale: sa.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }], opacity: sa.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
              <Icon name="check" size={26} color={colors.ink} stroke={3} />
            </Animated.View>
            <Animated.Text
              style={[
                s.title,
                {
                  marginTop: 12,
                  marginBottom: 0,
                  textAlign: 'center',
                  opacity: sa.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
                  transform: [{ translateY: sa.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
                },
              ]}
            >
              {successTitle}
            </Animated.Text>
          </View>
        ) : (
          <>
            <Text style={s.title}>{title}</Text>
            <Text style={s.text}>{text}</Text>
            <View style={s.row}>
              <Button label={noLabel} tone="no" onPress={() => leave(onNo)} style={{ flex: 1 }} />
              <Button label={yesLabel} tone="yes" icon={yesIcon || undefined} onPress={yes} style={{ flex: 1 }} />
            </View>
          </>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { justifyContent: 'center', padding: 24 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22 },
  title: { fontSize: 20, fontWeight: '900', color: colors.ink, marginBottom: 8 },
  text: { fontSize: 15, fontWeight: '700', color: colors.inkSoft, lineHeight: 22 },
  okDot: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10, marginTop: 18 },
});
