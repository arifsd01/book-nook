import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../config/theme';
import { SHELF } from '../config/settings';
import { spineWidth } from '../utils/shelves';
import { shade } from '../utils/color';

// Kitaplıkta görünen kitap sırtı. Yükseklik hep aynı, kalınlık sayfa sayısına göre.
export default function BookSpine({ book, onPress }) {
  const ref = useRef(null);
  const w = spineWidth(book.pages);
  const H = SHELF.spineHeight;
  const inner = w - 3; // kenarlık düşülmüş sırt kalınlığı
  const lh = Math.floor((inner / 2) * 10) / 10; // iki satır sırta sığacak satır yüksekliği
  const fs = 9; // bütün sırtlarda aynı yazı boyutu ve kalınlığı
  // ad kelime sınırından dengeli biçimde İKİ SATIRA bölünür (iOS'un kendi sarmasına bırakılmaz)
  const words = book.title.trim().split(/\s+/);
  let rows = [words.join(' ')];
  if (words.length > 1) {
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const l1 = words.slice(0, i).join(' ');
      const l2 = words.slice(i).join(' ');
      const m = Math.max(l1.length, l2.length);
      if (!best || m < best.m) best = { m, rows: [l1, l2] };
    }
    rows = best.rows;
  } else if (rows[0].length > 12) {
    const h = Math.ceil(rows[0].length / 2);
    rows = [rows[0].slice(0, h), rows[0].slice(h)];
  }
  const dark = shade(book.color, -0.14);

  const press = () => {
    if (ref.current && ref.current.measureInWindow) {
      ref.current.measureInWindow((x, y, ww, hh) => onPress(book, { x, y, w: ww, h: hh }));
    } else {
      onPress(book, null);
    }
  };

  return (
    <Pressable
      ref={ref}
      onPress={press}
      style={({ pressed }) => ({
        width: w,
        height: H,
        marginRight: SHELF.spineGap,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {/* arkadaki panele düşen yumuşak gölge */}
      <View pointerEvents="none" style={[s.cast, { backgroundColor: dark }]} />
      <View style={[s.spine, { backgroundColor: book.color, borderColor: dark }]}>
        <View style={[s.band, { top: 7, backgroundColor: dark }]} />
        <View style={[s.band, { top: 12, backgroundColor: dark, opacity: 0.5 }]} />
        <View
          style={{
            position: 'absolute',
            left: (w - 3) / 2 - (H - 3) / 2,
            top: (H - 3) / 2 - (w - 3) / 2,
            width: H - 3,
            height: w - 3,
            alignItems: 'center',
            justifyContent: 'center',
            paddingLeft: 5,
            paddingRight: 17,
            transform: [{ rotate: '-90deg' }],
          }}
        >
          {rows.map((r, i) => (
            <Text
              key={i}
              numberOfLines={1}
              style={[s.title, { alignSelf: 'stretch', fontSize: fs, lineHeight: 11, fontWeight: '600' }]}
            >
              {r.replace(/ /g, '\u2009')}
            </Text>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  spine: {
    flex: 1,
    borderRadius: 3,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  cast: { position: 'absolute', left: 1, right: 1, top: 2, bottom: 0, borderRadius: 3, shadowColor: '#2A170A', shadowOpacity: 0.5, shadowRadius: 4, shadowOffset: { width: 3, height: 1 } },
  band: { position: 'absolute', left: 0, right: 0, height: 2.5 },
  title: { color: colors.ink, fontWeight: '600', textAlign: 'center', includeFontPadding: false, textAlignVertical: 'center' },
});
