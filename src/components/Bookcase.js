import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BookSpine from './BookSpine';
import Decor from './Decor';
import { colors, radius, softShadow } from '../config/theme';
import { SHELF } from '../config/settings';
import { layoutShelves } from '../utils/shelves';

const LEG = 24;
const SIDE = 24;   // ekran kenarı ile kitaplık arası
const INNER_PAD = 8;

export default function Bookcase({ books, onBookPress }) {
  const { width } = useWindowDimensions();
  const frameW = width - SIDE * 2;
  const innerW = frameW - SHELF.frame * 2 - INNER_PAD * 2;
  const cases = useMemo(() => layoutShelves(books, innerW), [books, innerW]);
  const [page, setPage] = useState(0);

  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {cases.map((shelves, ci) => (
          <View key={ci} style={{ width, alignItems: 'center' }}>
            <View style={[s.frame, softShadow, { width: frameW }]}>
              <View style={s.back}>
                {shelves.map((shelf, si) => {
                  const free = innerW - shelf.px;
                  const showDecor = free >= SHELF.decorMinSpace;
                  return (
                    <View key={si}>
                      <View style={s.row}>
                        {shelf.books.map((b) => (
                          <BookSpine key={b.id} book={b} onPress={onBookPress} />
                        ))}
                        {showDecor ? (
                          <View style={s.decor}>
                            <Decor index={ci * SHELF.shelvesPerCase + si} />
                          </View>
                        ) : null}
                      </View>
                      <View style={s.board} />
                    </View>
                  );
                })}
              </View>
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

// Kitaplığın küçük mobilya ayakları:  /  \
function Legs({ width }) {
  const L = width - 0;
  const left = 'M34 0 L54 0 L39 22 L26 22 Z';
  const right = `M${L - 34} 0 L${L - 54} 0 L${L - 39} 22 L${L - 26} 22 Z`;
  return (
    <View style={{ width, height: LEG, marginTop: -2 }} pointerEvents="none">
      <Svg width={width} height={LEG}>
        <Path d={left} fill={colors.shelfBoard} stroke={colors.shelfBoard} strokeWidth="3" strokeLinejoin="round" />
        <Path d={right} fill={colors.shelfBoard} stroke={colors.shelfBoard} strokeWidth="3" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  frame: {
    backgroundColor: colors.caseFrame,
    borderRadius: radius.xl,
    padding: SHELF.frame,
  },
  back: {
    backgroundColor: colors.caseBack,
    borderRadius: radius.lg,
    paddingHorizontal: INNER_PAD,
    overflow: 'hidden',
  },
  row: {
    height: SHELF.spineHeight + 12,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  decor: { marginLeft: 'auto', paddingBottom: 2, paddingRight: 4 },
  board: {
    height: 12,
    marginHorizontal: -INNER_PAD,
    backgroundColor: colors.shelfBoard,
    borderRadius: 6,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { width: 22, backgroundColor: colors.primary },
});
