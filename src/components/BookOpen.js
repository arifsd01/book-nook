import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import BookCover from './BookCover';
import Icon from './Icon';
import BookFlip from './BookFlip';
import { colors, softShadow } from '../config/theme';
import { BOOK_OPEN } from '../config/settings';
import { shade } from '../utils/color';

// Kitap öne gelir → kapağı soldan açılır → ortadan açık bir kitap (2 sayfa) görünür.
// left(api)  : sol sayfa (kapağın içi)
// right(api) : sağ sayfa
// spreads   : (isteğe bağlı) [{ left, right }, { left, right }] → iki açılımlı, çevrilebilen kitap (left/right yerine)
// api.close(after?) : kitabı animasyonla kapatır, sonra after() çalışır
export default function BookOpen({ book, origin, left, right, spreads, flipTo, onFlipSettled, onCloseStart, onGear, onClosed, overlay, hideBook, closeRequest }) {
  const { width: sw, height: sh } = useWindowDimensions();
  const W = Math.min(200, Math.floor((sw - 24) / 2));
  const H = Math.round(W * 1.55);

  const fly = useRef(new Animated.Value(0)).current;
  const open = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);
  const [cur, setCur] = useState(0); // kitapta şu an açık olan açılım; kapanırken sayfalar buradan kapanır
  const [opened, setOpened] = useState(false); // kapak tamamen açıldı → sayfa içeriği şimdi bağlanır (açılırken yazılar titremesin)
  const pagesFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fly, { toValue: 1, duration: BOOK_OPEN.flyMs + 70, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(open, { toValue: 1, duration: BOOK_OPEN.openMs, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (!finished) return;
      setOpened(true);
      Animated.timing(pagesFade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  }, []);

  // mode 'full': kapak kapanır + kitap raftaki yerine döner (varsayılan)
  // mode 'fold': sadece kapak kapanır, kitap ortada kalır (silme animasyonuna geçiş için)
  // mode 'fade': sadece arka perde/kitap kaybolur
  const run = (mode, after) => {
    if (busy.current) return;
    busy.current = true;
    Keyboard.dismiss();
    onCloseStart && onCloseStart();
    if (mode !== 'fade') setOpened(false);
    const seq = [];
    if (mode !== 'fade') {
      seq.push(Animated.timing(open, { toValue: 0, duration: mode === 'fold' ? 380 : BOOK_OPEN.openMs * 0.8, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }));
    }
    if (mode !== 'fold') {
      seq.push(Animated.timing(fly, { toValue: 0, duration: mode === 'fade' ? 260 : (BOOK_OPEN.flyMs + 70) * 0.9, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
    }
    Animated.sequence(seq).start(() => {
      if (mode === 'fold') busy.current = false;
      else onClosed && onClosed();
      after && after();
    });
  };
  const close = (after) => run('full', after);
  const api = { close };

  // dışarıdan "kapat" isteği (ör. kitap silinirken)
  useEffect(() => {
    if (closeRequest) run(closeRequest.mode || 'full', closeRequest.after);
  }, [closeRequest]);

  const o = origin || { x: sw / 2 - 15, y: sh / 2 - 60, w: 30, h: 120 };
  const dx = o.x + o.w / 2 - sw / 2;
  const dy = o.y + o.h / 2 - sh / 2;
  const startScale = Math.min(1, Math.max(0.2, o.h / H));

  const tx = fly.interpolate({ inputRange: [0, 1], outputRange: [dx, 0] });
  // hafif yay çizerek (biraz yukarı kalkıp) ortaya gelir
  const ty = fly.interpolate({ inputRange: [0, 0.5, 1], outputRange: [dy, dy * 0.45 - 16, 0] });
  // gelirken çok az büyüyüp yerine oturur
  const sc = fly.interpolate({ inputRange: [0, 0.85, 1], outputRange: [startScale, 1, 1] });
  const rot = fly.interpolate({ inputRange: [0, 0.8, 1], outputRange: ['0deg', '0deg', '0deg'] });
  const op = fly.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] });
  const shift = open.interpolate({ inputRange: [0, 1], outputRange: [-W / 2, 0] }); // kapalıyken kapak ortada
  // Kapak ilk yarıda ortadaki sırta doğru -90°'ye döner (kenardan görünür),
  // sol sayfa ikinci yarıda +90°'den 0°'ye açılır. Böylece "arka yüz" hilesine gerek kalmaz.
  const coverRot = open.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '-90deg', '-90deg'] });
  const coverOp = open.interpolate({ inputRange: [0, 0.499, 0.5, 1], outputRange: [1, 1, 0, 0] });
  const leftRot = open.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['90deg', '90deg', '0deg'] });
  const leftOp = open.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [0, 0, 1, 1] });
  const gearOp = open.interpolate({ inputRange: [0, 0.75, 1], outputRange: [0, 0, 1] });

  const dark = shade(book.color, -0.14);
  const Center = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
  const centerProps = Platform.OS === 'ios' ? { behavior: 'padding' } : {};

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={() => close()}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity: fly }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => close()} />
      </Animated.View>

      <Center style={[s.center, hideBook && { opacity: 0 }]} pointerEvents="box-none" {...centerProps}>
        <Animated.View
          style={{
            width: 2 * W,
            height: H,
            opacity: op,
            transform: [{ translateX: tx }, { translateY: ty }, { scale: sc }, { rotate: rot }],
          }}
        >
          <Animated.View style={{ width: 2 * W, height: H, transform: [{ translateX: shift }] }}>
            {/* sağ sayfa */}
            <View style={[s.pageBase, spreads && { paddingLeft: 18 }, { left: W, width: W, height: H, borderTopRightRadius: 16, borderBottomRightRadius: 16, borderTopLeftRadius: 3, borderBottomLeftRadius: 3 }]}>
              {spreads ? (opened && cur > 0 ? null : spreads[Math.min(cur, spreads.length - 1)].right) : right(api)}
              <View pointerEvents="none" style={s.edgeR} />
            </View>

            {/* sol sayfa: sağ kenarından (sırttan) menteşeli, ikinci yarıda açılır */}
            <Animated.View
              pointerEvents="box-none"
              style={[
                s.pageBase,
                {
                  left: 0,
                  width: W + 1,
                  paddingRight: spreads ? 19 : 13,
                  height: H,
                  borderTopLeftRadius: 16,
                  borderBottomLeftRadius: 16,
                  borderTopRightRadius: 3,
                  borderBottomRightRadius: 3,
                  opacity: leftOp,
                  transform: [{ perspective: 1500 }, { translateX: (W + 1) / 2 }, { rotateY: leftRot }, { translateX: -(W + 1) / 2 }],
                },
              ]}
            >
              {spreads ? (opened && cur > 0 ? null : spreads[Math.min(cur, spreads.length - 1)].left) : left(api)}
              <View pointerEvents="none" style={s.edgeL} />
            </Animated.View>

            {/* kapak: sol kenarından menteşeli, ilk yarıda ortadaki sırta döner */}
            <Animated.View
              pointerEvents="none"
              style={[
                s.face,
                {
                  left: W,
                  width: W,
                  height: H,
                  padding: 0,
                  borderTopRightRadius: 9 * (H / 150),
                  borderBottomRightRadius: 9 * (H / 150),
                  borderTopLeftRadius: 2 * (H / 150),
                  borderBottomLeftRadius: 2 * (H / 150),
                  borderWidth: 1.5 * (H / 150),
                  backgroundColor: book.color,
                  borderColor: dark,
                  opacity: coverOp,
                  transform: [{ perspective: 1500 }, { translateX: -W / 2 }, { rotateY: coverRot }, { translateX: W / 2 }],
                },
              ]}
            >
              <BookCover book={book} k={H / 150} />
            </Animated.View>

            {/* çevrilebilen sayfalar: kapak tamamen açılınca belirir */}
            {spreads && opened ? (
              <Animated.View pointerEvents="box-none" style={{ position: 'absolute', left: 0, top: 0, width: 2 * W, height: H, opacity: pagesFade }}>
                <BookFlip W={W} H={H} spreads={spreads} flipTo={flipTo} onSettled={onFlipSettled} onIndex={setCur} />
              </Animated.View>
            ) : null}

            {onGear ? (
              <Animated.View style={[s.gear, { opacity: gearOp, zIndex: 20 }]}>
                <Pressable onPress={onGear} hitSlop={10} style={s.gearBtn}>
                  <Icon name="gear" size={18} color={colors.ink} />
                </Pressable>
              </Animated.View>
            ) : null}
          </Animated.View>
        </Animated.View>
      </Center>
      {overlay || null}
    </Modal>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pageBase: { position: 'absolute', top: 0, backgroundColor: colors.paper, padding: 12 },
  face: {
    position: 'absolute',
    top: 0,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    borderWidth: 1.5,
    padding: 12,
  },
  coverInner: {
    position: 'absolute',
    top: 10,
    left: 14,
    right: 10,
    bottom: 10,
    borderWidth: 2,
    borderRadius: 10,
    opacity: 0.55,
  },
  ribbon: { position: 'absolute', top: 0, right: 22, width: 14, height: 34, borderBottomLeftRadius: 7, borderBottomRightRadius: 7 },
  coverText: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 10 },
  coverTitle: { fontSize: 18, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  coverAuthor: { fontSize: 12, fontWeight: '700', color: colors.ink, opacity: 0.7, textAlign: 'center' },
  gear: { position: 'absolute', top: 8, right: 8 },
  gearBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  edgeL: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(120,90,70,0.2)' },
  edgeR: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(120,90,70,0.2)' },
  crease: { position: 'absolute', top: 0, width: 2, backgroundColor: 'rgba(120,90,70,0.18)' },
});
