import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Bunny from './Bunny';
import Icon from './Icon';
import { Button, ProgressBar } from './ui';
import { colors } from '../config/theme';
import { strings } from '../config/strings';
import { fmt } from '../utils/dates';
import { bookDays } from '../utils/stats';

// Açılan kitabın sol sayfası: Kitap adı / Yazar / Sayfa (sağ sayfayla aynı düzen).
// progress=true (Okuma ekranı): her şey dikey ortalanır; "45/55 sayfa"nın hemen altında ilerleme çubuğu,
// onun altında da bulunduğun yeri V ile gösteren, el sallayan tavşan olur.
export function LeftPage({ book, progress }) {
  const pagesVal = progress
    ? `${book.currentPage}/${book.pages} ${strings.pagesUnit}`
    : `${book.pages} ${strings.pagesUnit}`;
  return (
    <View style={progress ? { flex: 1, justifyContent: 'center' } : { flex: 1, paddingTop: 30 }}>
      <Row label={strings.fTitle} value={book.title} lines={progress ? 3 : 4} />
      <Row label={strings.fAuthor} value={book.author || strings.noDate} lines={progress ? 1 : 2} />
      <Row label={strings.fPages} value={pagesVal} />
      {progress ? <ProgressBunny book={book} /> : null}
    </View>
  );
}

// İlerleme çubuğu + altında, bulunduğun sayfayı gösteren V çıkıntılı kutuda "buradayım" diyen tavşan
function ProgressBunny({ book }) {
  const [bw, setBw] = useState(0);

  const BUB = 44;
  const PAD = 7; // çubuk iki yandan içeride; böylece V başta ve sonda da tam konumu gösterir
  const p = Math.max(0, Math.min(1, book.currentPage / book.pages));
  const x = PAD + p * Math.max(0, bw - PAD * 2);
  const left = Math.max(0, Math.min(bw - BUB, x - BUB / 2));
  const tail = x - left; // her zaman [PAD, BUB-PAD] aralığında → V sayfayla birlikte sürekli kayar
  return (
    <View style={{ marginTop: -6 }}>
      <View onLayout={(e) => setBw(e.nativeEvent.layout.width)} style={{ paddingHorizontal: PAD }}>
        <ProgressBar value={p} color={book.color} />
      </View>
      <View style={{ height: BUB + 12 }}>
        {bw > 0 ? (
          <View style={{ position: 'absolute', left, top: 10, width: BUB, height: BUB }}>
            <View style={[s.bubble, { width: BUB, height: BUB }]}>
              <Bunny size={36} wave />
            </View>
            <View style={[s.tailUp, { left: tail - 5 }]} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

// Kitaplıkta açılan kitabın sağ sayfası: tarihler ve günlük ortalama
export function DetailRight({ book }) {
  const days = bookDays(book);
  const avg = days ? Math.round(book.pages / days) : null;
  return (
    <View style={{ flex: 1, paddingTop: 30 }}>
      <Row label={strings.dStart} value={book.startDate ? fmt(book.startDate) : strings.noDate} />
      <Row label={strings.dEnd} value={book.endDate ? fmt(book.endDate) : strings.noDate} />
      <Row label={strings.dAvg} value={avg ? `${avg} ${strings.pagesUnit}` : strings.noDate} />
    </View>
  );
}

function Row({ label, value, lines = 1 }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue} numberOfLines={lines}>{value}</Text>
    </View>
  );
}

// "Okuma" ekranında açılan kitabın sağ sayfası: sayfa seçici, Kaydet, hemen altında Bitirdim (hepsi ortalı)
export function ReadingRight({ book, onSave, onFinish }) {
  const [val, setVal] = useState(String(book.currentPage || 0));
  const num = Math.max(0, Math.min(book.pages, parseInt(val, 10) || 0));
  const set = (n) => setVal(String(Math.max(0, Math.min(book.pages, n))));
  return (
    <View style={{ flex: 1, paddingTop: 22, justifyContent: 'center' }}>
      <Text style={[s.rowLabel, { textAlign: 'center' }]}>{strings.stoppedAt}</Text>
      <View style={s.stepper}>
        <Pressable style={s.stepBtn} onPress={() => set(num - 1)}><Icon name="minus" size={16} color={colors.ink} stroke={2.6} /></Pressable>
        <TextInput
          value={val}
          onChangeText={(t) => setVal(t.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          style={s.stepInput}
          selectTextOnFocus
        />
        <Pressable style={s.stepBtn} onPress={() => set(num + 1)}><Icon name="plus" size={16} color={colors.ink} stroke={2.6} /></Pressable>
      </View>
      <View style={s.quickRow}>
        <Pressable style={s.quick} onPress={() => set(num - 10)}><Text style={s.quickText}>−10</Text></Pressable>
        <Text style={s.small}>/ {book.pages}</Text>
        <Pressable style={s.quick} onPress={() => set(num + 10)}><Text style={s.quickText}>+10</Text></Pressable>
      </View>
      <Button label={strings.save} tone="lavender" small onPress={() => onSave(num)} style={{ marginTop: 14 }} />
      <Button label={strings.finishBook} tone="mint" icon="check" small onPress={onFinish} style={{ marginTop: 8 }} />
    </View>
  );
}

const s = StyleSheet.create({
  small: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  rowLabel: { fontSize: 12.5, fontWeight: '900', color: colors.ink, marginBottom: 3 },
  rowValue: { fontSize: 14.5, fontWeight: '600', color: colors.inkSoft, lineHeight: 19 },
  bubble: { borderRadius: 13, backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  tailUp: { position: 'absolute', top: -6, width: 10, height: 10, backgroundColor: colors.bg, borderLeftWidth: 2, borderTopWidth: 2, borderColor: colors.primary, transform: [{ rotate: '45deg' }] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  stepBtn: { width: 34, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepInput: { flex: 1, minWidth: 0, height: 40, textAlign: 'center', fontSize: 20, fontWeight: '900', color: colors.ink, backgroundColor: colors.bg, borderRadius: 12, borderWidth: 2, borderColor: colors.line, padding: 0 },
  quickRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  quick: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.line },
  quickText: { fontSize: 12, fontWeight: '800', color: colors.ink },
});
