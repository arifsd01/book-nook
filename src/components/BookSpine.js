import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { colors } from '../config/theme';
import { SHELF, STATUSES } from '../config/settings';
import { spineWidth } from '../utils/shelves';
import { shade } from '../utils/color';

// Kitaplıkta görünen kitap sırtı. Yükseklik hep aynı, kalınlık sayfa sayısına göre.
export default function BookSpine({ book, onPress }) {
  const ref = useRef(null);
  const w = spineWidth(book.pages);
  const H = SHELF.spineHeight;
  const lines = w >= 30 ? 2 : 1;
  const dark = shade(book.color, -0.14);
  const icon = (STATUSES.find((x) => x.key === book.status) || STATUSES[0]).icon;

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
        transform: [{ translateY: pressed ? -5 : 0 }],
      })}
    >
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
            paddingHorizontal: 19,
            transform: [{ rotate: '-90deg' }],
          }}
        >
          <Text numberOfLines={lines} style={[s.title, { fontSize: lines === 2 ? 10 : 11.5, lineHeight: lines === 2 ? 12 : 14 }]}>
            {book.title}
          </Text>
        </View>
        <View style={s.icon}>
          <Icon name={icon} size={11} color={colors.ink} filled stroke={1.6} />
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  spine: {
    flex: 1,
    borderRadius: 7,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  band: { position: 'absolute', left: 0, right: 0, height: 2.5 },
  title: { color: colors.ink, fontWeight: '800', textAlign: 'center', includeFontPadding: false, textAlignVertical: 'center' },
  icon: { position: 'absolute', bottom: 6, left: 0, right: 0, alignItems: 'center', opacity: 0.75 },
});
