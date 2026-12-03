import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, View } from 'react-native';
import { colors } from '../config/theme';

// Gerçek kitap gibi sayfa çevirme; istenen sayıda açılım (iki sayfa) destekler.
//
// spreads: [{ left, right }, { left, right }, ...]   (her açılım = yan yana iki sayfa)
// Açılımlar arasında bir "yaprak" (kâğıt) vardır: yaprak i'nin ön yüzü = açılım i'nin sağı,
// arka yüzü = açılım i+1'in solu. Yaprak sırttan (ortadan) döner.
// Altta sabit: açılım 0'ın solu (en sol) ve son açılımın sağı (en sağ).
// Bütün sayfalar HER ZAMAN bağlı kalır, çevirme sırasında yeniden oluşturulmaz.
//
// pos: kaçıncı açılımın göründüğü (0, 1, 2 ... sürükleme sırasında ara değerler alır).
// Dinlenme halinde (çevirme yokken) hiç 3B dönüş yoktur: sayfalar düz yerinde durur.

const PERSPECTIVE = 1500;
const MAXDEG = -179.5; // tam -180° yerine: iOS tam 180°'de arka yüzü yanlış çiziyor; fark gözle görülmez
const SPINE_PAD = 18;  // sırt tarafındaki ekstra boşluk
const SIDE_PAD = 12;   // dış kenar boşluğu

function Page({ side, children, w, h }) {
  const left = side === 'left';
  return (
    <View
      style={[
        s.page,
        {
          width: w,
          height: h,
          paddingVertical: SIDE_PAD,
          paddingLeft: left ? SIDE_PAD : SPINE_PAD,
          paddingRight: left ? SPINE_PAD : SIDE_PAD,
          borderTopLeftRadius: left ? 16 : 3,
          borderBottomLeftRadius: left ? 16 : 3,
          borderTopRightRadius: left ? 3 : 16,
          borderBottomRightRadius: left ? 3 : 16,
        },
      ]}
    >
      {children}
      {/* sırttaki kıvrım çizgisi sayfanın kenarıdır: sayfayla birlikte durur */}
      <View pointerEvents="none" style={[s.edge, left ? { right: 0 } : { left: 0 }]} />
    </View>
  );
}

// flipTo: { index, n } → n her değiştiğinde kitap otomatik olarak index. açılıma çevrilir
export default function BookFlip({ W, H, spreads, flipTo, onSettled, onIndex }) {
  const N = spreads.length;
  const [idx0, setIdx] = useState(0);
  const idx = Math.min(idx0, N - 1);
  const idxRef = useRef(0);
  idxRef.current = idx;
  const nRef = useRef(N);
  nRef.current = N;
  const pos = useRef(new Animated.Value(0)).current;
  const cur = useRef(0);
  const start = useRef(0);
  const busy = useRef(false);
  const dims = useRef(W);
  dims.current = W;
  const [settled, setSettledState] = useState(true);
  const settledRef = useRef(true);
  const [mv, setMvState] = useState(null); // dönen yaprağın numarası
  const setRest = (v) => {
    settledRef.current = v;
    setSettledState(v);
    if (v) setMvState(null);
  };

  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      cur.current = value;
    });
    return () => pos.removeListener(id);
  }, []);

  // to: gidilecek açılım numarası
  const go = (to) => {
    const from = idxRef.current;
    if (to !== from) setMvState(to > from ? from : from - 1);
    settledRef.current = false;
    setSettledState(false);
    busy.current = true;
    Animated.timing(pos, {
      toValue: to,
      duration: Math.max(180, 560 * Math.abs(cur.current - to)),
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      busy.current = false;
      idxRef.current = to;
      setIdx(to);
      setRest(true);
      onIndex && onIndex(to);
      onSettled && onSettled();
    });
  };
  const goRef = useRef(go);
  goRef.current = go;

  // dışarıdan otomatik çevirme isteği (ör. yazı yeni sayfaya taştı)
  const pending = useRef(null);
  const seenN = useRef(flipTo ? flipTo.n : 0);
  useEffect(() => {
    if (flipTo && flipTo.n !== seenN.current) {
      seenN.current = flipTo.n;
      pending.current = flipTo.index;
    }
    const t = pending.current;
    if (t == null) return;
    if (t === idxRef.current) {
      pending.current = null;
    } else if (t < N && !busy.current) {
      pending.current = null;
      goRef.current(t);
    }
  }, [flipTo && flipTo.n, N]);

  const canDrag = (g) =>
    !busy.current &&
    Math.abs(g.dx) > 8 &&
    Math.abs(g.dx) > Math.abs(g.dy) * 1.2 &&
    (g.dx < 0 ? idxRef.current < nRef.current - 1 : idxRef.current > 0);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // yatay sürükleme çocuklardan (yazı alanı vb.) önce yakalanır
      onMoveShouldSetPanResponderCapture: (_, g) => canDrag(g),
      onMoveShouldSetPanResponder: (_, g) => canDrag(g),
      onPanResponderGrant: () => {
        start.current = cur.current;
      },
      onPanResponderMove: (_, g) => {
        if (busy.current) return;
        const i = idxRef.current;
        if (settledRef.current) {
          settledRef.current = false;
          setMvState(g.dx < 0 ? i : i - 1);
          setSettledState(false);
        }
        const lo = Math.max(0, i - 1);
        const hi = Math.min(nRef.current - 1, i + 1);
        const p = start.current - g.dx / dims.current;
        pos.setValue(Math.max(lo, Math.min(hi, p)));
      },
      onPanResponderRelease: (_, g) => {
        if (busy.current) return;
        const i = idxRef.current;
        const d = cur.current - i;
        if (Math.abs(d) < 0.001) return setRest(true);
        let target = i;
        if (d > 0 && (d > 0.3 || (g.vx < -0.4 && d > 0.03))) target = i + 1;
        if (d < 0 && (d < -0.3 || (g.vx > 0.4 && d < -0.03))) target = i - 1;
        goRef.current(target);
      },
      onPanResponderTerminate: () => {
        if (busy.current) return;
        goRef.current(idxRef.current);
      },
    })
  ).current;

  const leaves = [];
  for (let i = 0; i < N - 1; i++) {
    const animated = !settled && mv === i;
    let style;
    let frontStyle;
    let backStyle;
    let shade = null;
    if (animated) {
      // u: 0 = yaprak sağda düz, 1 = solda düz
      const u = pos.interpolate({ inputRange: [i, i + 1], outputRange: [0, 1], extrapolate: 'clamp' });
      const rotate = u.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${MAXDEG}deg`] });
      // yaprak -90°'de kenardan görünür: bu noktada ön yüz kaybolur, arka yüz belirir
      // (iOS'ta backfaceVisibility güvenilmediği için saydamlıkla yapılır)
      const frontOp = u.interpolate({ inputRange: [0, 0.4999, 0.5, 1], outputRange: [1, 1, 0, 0] });
      const backOp = u.interpolate({ inputRange: [0, 0.4999, 0.5, 1], outputRange: [0, 0, 1, 1] });
      shade = u.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.32, 0] });
      style = {
        left: W,
        zIndex: 100,
        transform: [{ perspective: PERSPECTIVE }, { translateX: -W / 2 }, { rotateY: rotate }, { translateX: W / 2 }],
      };
      frontStyle = { opacity: frontOp };
      backStyle = { opacity: backOp, transform: [{ rotateY: '180deg' }] };
    } else {
      const onLeft = i < idx;
      style = {
        left: onLeft ? 0 : W,
        zIndex: onLeft ? 10 + i : 60 - i,
        transform: [{ translateX: 0 }],
      };
      frontStyle = { opacity: onLeft ? 0 : 1 };
      backStyle = { opacity: onLeft ? 1 : 0, transform: [{ rotateY: '0deg' }] };
    }
    leaves.push(
      <Animated.View key={`leaf${i}`} pointerEvents="box-none" style={[s.fixed, { width: W, height: H }, style]}>
        <Animated.View pointerEvents={settled && i === idx ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, frontStyle]}>
          <Page side="right" w={W} h={H}>{spreads[i].right}</Page>
          {shade ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.shade, { opacity: shade }]} /> : null}
        </Animated.View>
        <Animated.View pointerEvents={settled && i === idx - 1 ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, backStyle]}>
          <Page side="left" w={W} h={H}>{spreads[i + 1].left}</Page>
          {shade ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.shade, { opacity: shade }]} /> : null}
        </Animated.View>
      </Animated.View>
    );
  }

  return (
    <View style={[StyleSheet.absoluteFill, { width: 2 * W, height: H }]} {...pan.panHandlers}>
      {/* en sol sabit sayfa: ilk açılımın solu */}
      <View pointerEvents={settled && idx === 0 ? 'auto' : 'none'} style={[s.fixed, { left: 0, zIndex: 1, width: W, height: H }]}>
        <Page side="left" w={W} h={H}>{spreads[0].left}</Page>
      </View>

      {/* en sağ sabit sayfa: son açılımın sağı */}
      <View pointerEvents={settled && idx === N - 1 ? 'auto' : 'none'} style={[s.fixed, { left: W, zIndex: 1, width: W, height: H }]}>
        <Page side="right" w={W} h={H}>{spreads[N - 1].right}</Page>
      </View>

      {leaves}
    </View>
  );
}

const s = StyleSheet.create({
  page: { backgroundColor: colors.paper },
  fixed: { position: 'absolute', top: 0 },
  shade: { backgroundColor: colors.ink },
  edge: { position: 'absolute', top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(120,90,70,0.2)' },
});
