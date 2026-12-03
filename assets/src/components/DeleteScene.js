import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Icon from './Icon';
import { colors } from '../config/theme';
import { shade } from '../utils/color';

// Kitap silinince: kapalı kitap çöp kutusunun üstüne gelir, içine düşer, kapak kapanır.
export default function DeleteScene({ book, onDone }) {
  const { width: sw, height: sh } = useWindowDimensions();
  const W = Math.min(200, Math.floor((sw - 24) / 2));
  const H = Math.round(W * 1.55);
  const CW = 150;
  const CH = 180;
  const canTop = sh / 2 - CH / 2 + 30;
  const rimY = canTop + CH * 0.25;
  const SC = 0.42;
  const bookH = H * SC;
  const hoverC = rimY - bookH / 2 - 26;
  const endC = rimY + bookH / 2 + 8;
  const dark = shade(book.color, -0.14);

  const can = useRef(new Animated.Value(0)).current;
  const up = useRef(new Animated.Value(0)).current;
  const fall = useRef(new Animated.Value(0)).current;
  const lid = useRef(new Animated.Value(0)).current;
  const wig = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(can, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(up, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fall, { toValue: 1, duration: 520, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(lid, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(wig, { toValue: 1, duration: 520, useNativeDriver: true }),
      ]),
      Animated.delay(250),
      Animated.timing(fade, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onDone());
  }, []);

  const ty = Animated.add(
    up.interpolate({ inputRange: [0, 1], outputRange: [0, hoverC - sh / 2] }),
    fall.interpolate({ inputRange: [0, 1], outputRange: [0, endC - hoverC] })
  );
  const sc = up.interpolate({ inputRange: [0, 1], outputRange: [1, SC] });
  const rot = fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '8deg'] });
  const lidRot = lid.interpolate({ inputRange: [0, 1], outputRange: ['-38deg', '0deg'] });
  const wigRot = wig.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-4deg', '4deg', '-2deg', '0deg'] });
  const LID_W = 112;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>

        {/* düşen kitap (kapalı) */}
        <Animated.View
          style={[
            s.book,
            { left: sw / 2 - W / 2, top: sh / 2 - H / 2, width: W, height: H, backgroundColor: book.color, borderColor: dark, transform: [{ translateY: ty }, { scale: sc }, { rotate: rot }] },
          ]}
        >
          <View style={[s.inner, { borderColor: dark }]} />
          <Icon name="star" size={18} color={colors.ink} filled />
          <Text style={s.title} numberOfLines={5}>{book.title}</Text>
        </Animated.View>

        {/* çöp kutusu (kitabın önünde durur, kitap arkasına girer) */}
        <Animated.View
          style={{
            position: 'absolute',
            left: sw / 2 - CW / 2,
            top: canTop,
            width: CW,
            height: CH,
            opacity: can,
            transform: [{ scale: can.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }, { rotate: wigRot }],
          }}
        >
          <Svg width={CW} height={CH} viewBox="0 0 100 120">
            <Path d="M16 30H84L78 108Q77 116 69 116H31Q23 116 22 108Z" fill={colors.sky} stroke={colors.ink} strokeWidth="4" strokeLinejoin="round" />
            <Path d="M38 46V102M50 46V102M62 46V102" stroke={colors.ink} strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
          </Svg>
          <Animated.View
            style={{
              position: 'absolute',
              left: (CW - LID_W) / 2,
              top: CH * 0.25 - 16,
              width: LID_W,
              height: 16,
              borderRadius: 8,
              backgroundColor: colors.lavender,
              borderWidth: 3,
              borderColor: colors.ink,
              transform: [{ translateX: -LID_W / 2 }, { rotate: lidRot }, { translateX: LID_W / 2 }],
            }}
          >
            <View style={s.handle} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  book: { position: 'absolute', borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14 },
  inner: { position: 'absolute', top: 10, left: 14, right: 10, bottom: 10, borderWidth: 2, borderRadius: 10, opacity: 0.55 },
  title: { fontSize: 18, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  handle: { position: 'absolute', top: -9, alignSelf: 'center', width: 26, height: 8, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 3, borderBottomWidth: 0, borderColor: colors.ink },
});
