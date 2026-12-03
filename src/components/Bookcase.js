import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import BookSpine from './BookSpine';
import Rug from './Rug';
import { colors, softShadow } from '../config/theme';
import { SHELF } from '../config/settings';
import { layoutShelves } from '../utils/shelves';
import { shade } from '../utils/color';

const LEG = 16;
const SIDE = 24;   // ekran kenarı ile kitaplık arası
const INNER_PAD = 8;
const LAMP_H = 22;     // kitaplığın üstündeki boşluk
const RUG_H = 128;     // halının yüksekliği
const RUG_EXTRA = 70;  // halının kitaplığın altından taşan kısmı (ayaklar halının üstünde durur)

// Hafif 3 boyutlu görünüm için renk geçişi (dolgu). stops: [[konum, renk, opaklık?], ...]
let gradId = 0;
function Grad({ stops, horizontal }) {
  const id = useRef('bcg' + ++gradId).current;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2={horizontal ? '1' : '0'} y2={horizontal ? '0' : '1'}>
          {stops.map(([o, c, op], i) => (
            <Stop key={i} offset={String(o)} stopColor={c} stopOpacity={op == null ? 1 : op} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export default function Bookcase({ books, onBookPress, onEdge }) {
  const { width } = useWindowDimensions();
  const frameW = width - SIDE * 2;
  const innerW = frameW - SHELF.frame * 2 - INNER_PAD * 2;
  const cases = useMemo(() => layoutShelves(books, innerW), [books, innerW]);
  const [page, setPage] = useState(0);
  const touch = useRef({ x: 0, y: 0, fired: false });
  // son kitaplıkta sola, ilk kitaplıkta sağa sürükleme komşu menüye geçer
  const checkEdge = (e) => {
    const t = touch.current;
    if (t.fired || !onEdge) return;
    const dx = e.nativeEvent.pageX - t.x;
    const dy = e.nativeEvent.pageY - t.y;
    if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && page >= cases.length - 1) (t.fired = true), onEdge(1);
    else if (dx > 0 && page <= 0) (t.fired = true), onEdge(-1);
  };

  return (
    <View
      onTouchStart={(e) => (touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, fired: false })}
      onTouchMove={checkEdge}
    >
      <ScrollView
        horizontal
        pagingEnabled
        bounces={false} // uçta takılmaz: ilk kitaplık sağa, son kitaplık sola gitmez; hareketi menü sayfalayıcısı alır
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {cases.map((shelves, ci) => (
          <View key={ci} style={{ width, alignItems: 'center', paddingTop: LAMP_H, paddingBottom: RUG_EXTRA }}>
            {/* halı: kitaplığın arkasında/altında, ayaklar üstüne basar */}
            <View style={s.rug} pointerEvents="none">
              <Rug width={width - 12} height={RUG_H} />
            </View>

            <View style={[s.frame, softShadow, { width: frameW }]}>
              {/* dış çerçeve: üstten ışık alan, damarlı ahşap */}
              <FrameSkin id={`f${ci}`} />
              <CaseBack id={`b${ci}`}>
                {shelves.map((shelf, si) => {
                  return (
                    // üst raf, altındaki rafa düşen gölgenin üstünde kalsın
                    <View key={si} style={{ zIndex: shelves.length - si }}>
                      <Board />
                      <View style={s.row}>
                        {shelf.books.map((b) => (
                          <BookSpine key={b.id} book={b} onPress={onBookPress} />
                        ))}
                      </View>
                      <View style={{ height: 12 }} />
                    </View>
                  );
                })}
              </CaseBack>
            </View>
            <Legs width={frameW} />
          </View>
        ))}
      </ScrollView>
      {cases.length > 1 ? (
        <View style={s.dots}>
          {cases.map((_, i) => (
            <View key={i} style={[s.dot, i === page && s.dotOn]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const DARK = '#2A170A';
const SH = 26; // iç yan gölge genişliği

// Arka panel: tahta birleşim çizgileri, içe doğru yumuşak gölgeler (iki yan + üst). Boyutlar ölçülüp piksel piksel çizilir,
// bu yüzden kenarlarda ince aydınlık şerit kalmaz.
function CaseBack({ id, children }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  const planks = [];
  for (let x = 58; x < w - 24; x += 58) {
    planks.push(<Rect key={'d' + x} x={x} y="0" width="1.4" height={h} fill={DARK} opacity="0.12" />);
    planks.push(<Rect key={'l' + x} x={x + 1.4} y="0" width="1" height={h} fill="#FFFFFF" opacity="0.07" />);
  }
  return (
    <View
      style={s.back}
      onLayout={(e) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })}
    >
      {w ? (
        <Svg style={StyleSheet.absoluteFill} width={w} height={h} pointerEvents="none">
          <Defs>
            <LinearGradient id={id + 'V'} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shade(colors.woodBack, -0.2)} />
              <Stop offset="0.45" stopColor={colors.woodBack} />
              <Stop offset="1" stopColor={shade(colors.woodBack, 0.05)} />
            </LinearGradient>
            <RadialGradient id={id + 'G'} cx="50%" cy="45%" rx="65%" ry="60%" fx="50%" fy="45%">
              <Stop offset="0" stopColor="#FFE2B0" stopOpacity="0.32" />
              <Stop offset="1" stopColor="#FFE2B0" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id={id + 'L'} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={DARK} stopOpacity="0.38" />
              <Stop offset="1" stopColor={DARK} stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id={id + 'R'} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={DARK} stopOpacity="0" />
              <Stop offset="1" stopColor={DARK} stopOpacity="0.38" />
            </LinearGradient>
            <LinearGradient id={id + 'T'} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={DARK} stopOpacity="0.34" />
              <Stop offset="1" stopColor={DARK} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={w} height={h} fill={`url(#${id}V)`} />
          <Rect x="0" y="0" width={w} height={h} fill={`url(#${id}G)`} />
          <Rect x="0" y="0" width={SH} height={h} fill={`url(#${id}L)`} />
          <Rect x={w - SH} y="0" width={SH} height={h} fill={`url(#${id}R)`} />
          <Rect x="0" y="0" width={w} height="26" fill={`url(#${id}T)`} />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

// Dış çerçeve: üstten ışık alan ahşap + ince ahşap damarları + üst kenarda parlak çizgi
function FrameSkin({ id }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  const grain = [];
  if (w) {
    for (let i = 0; i < 26; i++) {
      const y = (i * 47 + 13) % h;
      const x = (i * 83) % (w * 0.6);
      const len = w * 0.25 + ((i * 29) % 90);
      grain.push(<Rect key={i} x={x} y={y} width={len} height="1.1" fill={DARK} opacity={i % 3 ? 0.05 : 0.08} />);
    }
  }
  return (
    <View
      style={[StyleSheet.absoluteFill, s.frameClip]}
      onLayout={(e) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })}
    >
      {w ? (
        <Svg width={w} height={h} pointerEvents="none">
          <Defs>
            <LinearGradient id={id + 'V'} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shade(colors.woodFrame, 0.28)} />
              <Stop offset="0.16" stopColor={colors.woodFrame} />
              <Stop offset="1" stopColor={shade(colors.woodFrame, -0.2)} />
            </LinearGradient>
            <LinearGradient id={id + 'H'} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.38" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={w} height={h} fill={`url(#${id}V)`} />
          {grain}
          <Rect x="0" y="0" width={w} height="9" fill={`url(#${id}H)`} />
        </Svg>
      ) : null}
    </View>
  );
}

// Raf tahtası: kitaplar tahtanın üst yüzeyine oturur (altlarının bir kısmı yüzeyin üstüne biner),
// önde koyu ön yüz, altında arka panele düşen yumuşak gölge
function Board() {
  const b = colors.woodShelf;
  return (
    <View style={s.board} pointerEvents="none">
      <View style={s.boardTop}><Grad stops={[[0, shade(b, 0.12)], [1, shade(b, -0.04)]]} /></View>
      <View style={s.boardFront}><Grad stops={[[0, shade(b, 0.1)], [0.14, shade(b, -0.12)], [1, shade(b, -0.32)]]} /></View>
      <View style={s.boardShadow}><Grad stops={[[0, '#3A2414', 0.34], [1, '#3A2414', 0]]} /></View>
    </View>
  );
}

// Kitaplığın altındaki geniş taban tahtası (çerçeveden taşar), halının üstünde durur
function Legs({ width }) {
  const b = colors.woodShelf;
  const W = width + 20;
  return (
    <View style={{ width: W, height: LEG, marginTop: -8, borderRadius: 9, overflow: 'hidden' }} pointerEvents="none">
      <Grad stops={[[0, shade(b, 0.22)], [0.18, shade(b, 0.04)], [1, shade(b, -0.28)]]} />
      <View style={{ position: 'absolute', left: 6, right: 6, top: 0, height: 2, backgroundColor: '#FFFFFF', opacity: 0.45 }} />
    </View>
  );
}

const s = StyleSheet.create({
  rug: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  frame: {
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    padding: SHELF.frame,
    backgroundColor: colors.woodFrame,
  },
  frameClip: { borderTopLeftRadius: 34, borderTopRightRadius: 34, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, overflow: 'hidden' },
  back: {
    backgroundColor: colors.woodBack,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    paddingHorizontal: INNER_PAD,
    overflow: 'hidden',
  },
  row: {
    height: SHELF.spineHeight + 12,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    zIndex: 2,
  },
  decor: { marginLeft: 'auto', paddingBottom: 2, paddingRight: 4 },
  // tahta, satırın altından 6px yukarı başlar (kitapların altına biner); düzen yüksekliği değişmez
  board: { position: 'absolute', left: -INNER_PAD, right: -INNER_PAD, top: SHELF.spineHeight + 12 - 6, height: 18, zIndex: 1 },
  boardTop: { height: 10, overflow: 'hidden' },
  boardFront: { height: 8, overflow: 'hidden', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  boardShadow: { position: 'absolute', left: 0, right: 0, top: 18, height: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { width: 22, backgroundColor: colors.primary },
});
