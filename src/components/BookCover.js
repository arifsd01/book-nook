import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../config/theme';
import { shade } from '../utils/color';

// Kapak yüzü: Okuma menüsündeki kitap kartı ile kitaba basınca ekrana gelen kapak AYNI çizimi kullanır.
// k: ölçek (kartta 1; açılan kitapta yükseklik / 150).
export default function BookCover({ book, k = 1 }) {
  const dark = shade(book.color, -0.14);
  return (
    <View style={{ flex: 1, paddingLeft: 11 * k, paddingRight: 9 * k, paddingVertical: 12 * k }}>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: 6 * k, left: 8 * k, right: 6 * k, bottom: 6 * k, borderWidth: 1.5 * k, borderRadius: 6 * k, opacity: 0.55, borderColor: dark }}
      />
      <View style={s.top}>
        <Text style={{ fontSize: 12 * k, lineHeight: 14 * k, fontWeight: '900', color: colors.ink, textAlign: 'center' }} numberOfLines={4} adjustsFontSizeToFit minimumFontScale={0.6}>
          {book.title}
        </Text>
      </View>
      <View style={{ alignSelf: 'center', width: 40 * k, height: 3 * k, borderRadius: 2 * k, opacity: 0.7, marginVertical: 7 * k, backgroundColor: dark }} />
      <View style={s.bottom}>
        <Text style={{ fontSize: 10.5 * k, lineHeight: 12 * k, fontWeight: '700', color: colors.ink, opacity: 0.7, textAlign: 'center' }} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.6}>
          {book.author}
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  top: { flex: 14, justifyContent: 'flex-start', alignItems: 'center' },
  bottom: { flex: 9, justifyContent: 'flex-start', alignItems: 'center' },
});
