import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Icon from './Icon';
import { Button } from './ui';
import { bookPalette, colors } from '../config/theme';
import { SHELF } from '../config/settings';
import { strings } from '../config/strings';
import { spineWidth } from '../utils/shelves';
import { shade } from '../utils/color';
import { bookDays } from '../utils/stats';
import { useStore } from '../store';

// Kitap bitince: kapak kapanır → küçülüp sırt olur → rafa yerleşir → tebrikler.
// Hem "kitap bitti" hem "kitap eklendi" sahnesi için kullanılır; yazıları dışarıdan verilebilir.
// inline: true → Modal yerine bulunduğu ekranın üstünde açılır (ekleme sonrası gecikmesiz gelsin diye)
export default function FinishScene({ book, onDone, title = strings.congrats, text = strings.congratsText, btn = strings.congratsBtn, meta, inline, delay = 350 }) {
  const { width: sw, height: sh } = useWindowDimensions();
  const { setHideTabs } = useStore();
  // sahne açıkken alt menü görünmez, tek çıkış butona basmak
  useEffect(() => {
    setHideTabs(true);
    return () => setHideTabs(false);
  }, []);
  const W = Math.min(200, Math.floor((sw - 24) / 2));
  const H = Math.round(W * 1.55);
  const SW = spineWidth(book.pages);
  const SH = SHELF.spineHeight;

  const boardL = sw * 0.1;
  const boardW = sw * 0.8;
  const boardTop = sh * 0.46;
  const fillers = [
    { w: 26, c: bookPalette[1] },
    { w: 34, c: bookPalette[4] },
    { w: 22, c: bookPalette[7] },
  ];
  const slotX = boardL + 16 + fillers.reduce((a, f) => a + f.w + 3, 0);

  const t = useRef(new Animated.Value(0)).current; // kapak → sırt, rafa iniş
  const fadeIn = useRef(new Animated.Value(inline ? 0 : 1)).current; // ekran yumuşakça belirir
  const c = useRef(new Animated.Value(0)).current; // tebrik yazısı + yıldızlar
  const out = useRef(new Animated.Value(1)).current; // kapanırken sahne yumuşakça solar
  const closeScene = () => Animated.timing(out, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => onDone && onDone());

  useEffect(() => {
    if (inline) Animated.timing(fadeIn, { toValue: 1, duration: 320, useNativeDriver: false }).start();
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(t, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
      Animated.spring(c, { toValue: 1, friction: 5, tension: 80, useNativeDriver: false }),
    ]).start();
  }, []);

  const left = t.interpolate({ inputRange: [0, 1], outputRange: [sw / 2 - W / 2, slotX] });
  const top = t.interpolate({ inputRange: [0, 1], outputRange: [sh * 0.3 - H / 2, boardTop - SH] });
  const width = t.interpolate({ inputRange: [0, 1], outputRange: [W, SW] });
  const height = t.interpolate({ inputRange: [0, 1], outputRange: [H, SH] });
  const coverOp = t.interpolate({ inputRange: [0, 0.45], outputRange: [1, 0], extrapolate: 'clamp' });
  const spineOp = t.interpolate({ inputRange: [0.6, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const dark = shade(book.color, -0.14);

  const cx = slotX + SW / 2;
  const cy = boardTop - SH / 2;
  const sparkles = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  const days = bookDays(book);

  const avgPerDay = days ? Math.round(book.pages / days) : 0;
  const metaText = meta === undefined ? (days ? `${days} günde bitirdin • Günde ortalama ${avgPerDay} sayfa` : null) : meta;

  const content = (
      <Animated.View style={[s.root, { opacity: out }]}>
        {/* raf */}
        <View style={[s.board, { left: boardL, width: boardW, top: boardTop }]} />
        {fillers.map((f, i) => {
          const x = boardL + 16 + fillers.slice(0, i).reduce((a, q) => a + q.w + 3, 0);
          return <View key={i} style={[s.filler, { left: x, width: f.w, top: boardTop - SH, height: SH, backgroundColor: f.c, borderColor: shade(f.c, -0.14) }]} />;
        })}

        {/* yeni kitap */}
        <Animated.View style={[s.book, { left, top, width, height, backgroundColor: book.color, borderColor: dark }]}>
          <Animated.View style={[s.coverFace, { opacity: coverOp }]}>
            <Icon name="star" size={18} color={colors.ink} filled />
            <Text style={s.coverTitle} numberOfLines={5}>{book.title}</Text>
          </Animated.View>
          <Animated.View
            style={{
              position: 'absolute',
              left: (SW - 3) / 2 - (SH - 3) / 2,
              top: (SH - 3) / 2 - (SW - 3) / 2,
              width: SH - 3,
              height: SW - 3,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 19,
              opacity: spineOp,
              transform: [{ rotate: '-90deg' }],
            }}
          >
            <Text numberOfLines={SW >= 30 ? 2 : 1} style={[s.spineTitle, { fontSize: SW >= 30 ? 10 : 11.5 }]}>{book.title}</Text>
          </Animated.View>
        </Animated.View>

        {/* yıldız patlaması */}
        {sparkles.map((a, i) => {
          const r = 62 + (i % 2) * 22;
          return (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: cx - 9,
                top: cy - 9,
                opacity: c,
                transform: [
                  { translateX: c.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * r] }) },
                  { translateY: c.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * r] }) },
                  { scale: c },
                ],
              }}
            >
              <Icon name="star" size={18} color={i % 2 ? colors.primary : '#F2B94B'} filled />
            </Animated.View>
          );
        })}

        {/* tebrik yazısı */}
        <Animated.View style={[s.text, { top: boardTop + 56, opacity: c, transform: [{ scale: c.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}>
          <Text style={s.congrats}>{title}</Text>
          <Text style={s.sub}>“{book.title}” {text}</Text>
          {metaText ? <Text style={s.meta}>{metaText}</Text> : null}
          <Button label={btn} tone="primary" onPress={closeScene} style={{ marginTop: 22, alignSelf: 'stretch' }} />
        </Animated.View>
      </Animated.View>
  );

  if (inline) return <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeIn }]}>{content}</Animated.View>;
  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={closeScene}>
      {content}
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  board: { position: 'absolute', height: 14, borderRadius: 7, backgroundColor: colors.shelfBoard },
  filler: { position: 'absolute', borderRadius: 7, borderWidth: 1.5 },
  book: { position: 'absolute', borderRadius: 10, borderWidth: 1.5, overflow: 'hidden' },
  coverFace: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14 },
  coverTitle: { fontSize: 18, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  spineTitle: { fontWeight: '800', color: colors.ink, textAlign: 'center' },
  text: { position: 'absolute', left: 28, right: 28, alignItems: 'center' },
  congrats: { fontSize: 38, fontWeight: '900', color: colors.ink },
  sub: { fontSize: 16, fontWeight: '700', color: colors.inkSoft, textAlign: 'center', marginTop: 8 },
  meta: { fontSize: 14, fontWeight: '800', color: colors.primary, marginTop: 10, textAlign: 'center' },
});
