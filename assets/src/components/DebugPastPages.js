import React, { useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Calendar from './Calendar';
import { Button, Chip, Field } from './ui';
import { colors, radius } from '../config/theme';
import { fmt, todayKey } from '../utils/dates';

// ⚠️ GEÇİCİ DENEME ARACI: şu an okuduğun kitaba geçmiş bir güne sayfa ekler.
// İşin bitince Profile.js içinden <DebugPastPages /> satırını silmen yeterli.
export default function DebugPastPages({ books, onAdd }) {
  const [open, setOpen] = useState(false);
  const [bookId, setBookId] = useState(null);
  const [date, setDate] = useState(todayKey());
  const [pages, setPages] = useState('');
  const [picking, setPicking] = useState(false);
  const [msg, setMsg] = useState('');
  const { width: sw } = useWindowDimensions();
  const CW = 2 * Math.min(200, Math.floor((sw - 24) / 2)) - 24; // Kitaplığım'daki takvimle aynı genişlik
  const pa = useRef(new Animated.Value(0)).current; // takvim açılma animasyonu

  // yalnızca şu an okunan kitaplar listelenir
  const reading = books.filter((b) => b.status === 'reading');
  const id = bookId && reading.some((b) => b.id === bookId) ? bookId : reading[0] ? reading[0].id : null;

  const openPick = () => {
    setPicking(true);
    pa.setValue(0);
    Animated.spring(pa, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  };
  const closePick = (cb) =>
    Animated.timing(pa, { toValue: 0, duration: 170, useNativeDriver: false }).start(() => {
      setPicking(false);
      cb && cb();
    });

  const add = () => {
    const n = parseInt(pages, 10);
    if (!id || !date || !n) return setMsg('Kitap, tarih ve sayfa sayısı gerekli.');
    onAdd(id, date, n);
    setMsg(`Eklendi: ${fmt(date)} — ${n} sayfa`);
    setPages('');
  };

  return (
    <View style={{ marginBottom: 16 }}>
      <Button tone="soft" small label="Geçmiş güne sayfa ekle" onPress={() => { setOpen(true); setMsg(''); }} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <View style={s.root}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={s.card}>
            <Text style={s.heading}>Geçmiş güne sayfa ekle</Text>
            {reading.length === 0 ? (
              <Text style={s.note}>Şu an okuduğun bir kitap yok.</Text>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
                  {reading.map((b) => (
                    <Chip key={b.id} label={b.title} active={b.id === id} onPress={() => setBookId(b.id)} />
                  ))}
                </ScrollView>
                <Pressable onPress={openPick} style={s.dateBox}>
                  <Text style={s.dateLabel}>Tarih</Text>
                  <Text style={s.dateValue}>{fmt(date)}</Text>
                </Pressable>
                <Field label="Okunan sayfa" value={pages} onChangeText={(t) => setPages(t.replace(/[^0-9]/g, ''))} keyboardType="number-pad" />
                {msg ? <Text style={s.note}>{msg}</Text> : null}
                <View style={s.actions}>
                  <Button label="Kapat" tone="soft" small onPress={() => setOpen(false)} style={{ flex: 1 }} />
                  <Button label="Ekle" tone="lavender" small onPress={add} style={{ flex: 1 }} />
                </View>
              </>
            )}

          </View>
        </View>
        {picking ? (
          <View style={StyleSheet.absoluteFill}>
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim, opacity: pa }]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={() => closePick()} />
            </Animated.View>
            <View style={s.confirmWrap} pointerEvents="box-none">
              <Animated.View
                style={[
                  s.confirmCard,
                  {
                    width: CW,
                    opacity: pa,
                    transform: [
                      { translateY: pa.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
                      { scale: pa.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }) },
                    ],
                  },
                ]}
              >
                <Calendar
                  title="Tarih"
                  value={date}
                  max={todayKey()}
                  onPick={(d) => closePick(() => d && setDate(d))}
                  onClose={() => closePick()}
                />
              </Animated.View>
            </View>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: colors.overlay },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 20 },
  heading: { fontSize: 18, fontWeight: '900', color: colors.ink, marginBottom: 12 },
  note: { fontSize: 13, fontWeight: '700', color: colors.inkSoft, marginBottom: 8 },
  dateBox: { backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, paddingVertical: 8, paddingHorizontal: 14, marginBottom: 12 },
  dateLabel: { fontSize: 11, fontWeight: '800', color: colors.inkSoft },
  dateValue: { fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  confirmWrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  confirmCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
});
