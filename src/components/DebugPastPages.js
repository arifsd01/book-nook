import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Calendar from './Calendar';
import { Button, Chip, Field } from './ui';
import { colors, radius } from '../config/theme';
import { fmt, todayKey } from '../utils/dates';

// ⚠️ GEÇİCİ DENEME ARACI: eski bir güne sayfa ekler (mum çizelgesini denemek için).
// İşin bitince Profile.js içinden <DebugPastPages /> satırını silmen yeterli.
export default function DebugPastPages({ books, onAdd }) {
  const [open, setOpen] = useState(false);
  const [bookId, setBookId] = useState(null);
  const [date, setDate] = useState(todayKey());
  const [pages, setPages] = useState('');
  const [picking, setPicking] = useState(false);
  const [msg, setMsg] = useState('');

  const id = bookId || (books[0] && books[0].id);

  const add = () => {
    const n = parseInt(pages, 10);
    if (!id || !date || !n) return setMsg('Kitap, tarih ve sayfa sayısı gerekli.');
    onAdd(id, date, n);
    setMsg(`Eklendi: ${fmt(date)} — ${n} sayfa`);
    setPages('');
  };

  return (
    <View style={{ marginTop: 20 }}>
      <Button tone="soft" small label="🧪 Geçmiş güne sayfa ekle (deneme)" onPress={() => { setOpen(true); setMsg(''); }} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <View style={s.root}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={s.card}>
            {picking ? (
              <Calendar
                title="Tarih"
                value={date}
                max={todayKey()}
                onPick={(d) => { if (d) setDate(d); setPicking(false); }}
                onClose={() => setPicking(false)}
              />
            ) : (
              <>
                <Text style={s.heading}>Geçmiş güne sayfa ekle</Text>
                {books.length === 0 ? (
                  <Text style={s.note}>Önce kitaplığa bir kitap ekle.</Text>
                ) : (
                  <>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
                      {books.map((b) => (
                        <Chip key={b.id} label={b.title} active={b.id === id} onPress={() => setBookId(b.id)} />
                      ))}
                    </ScrollView>
                    <Pressable onPress={() => setPicking(true)} style={s.dateBox}>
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
              </>
            )}
          </View>
        </View>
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
});
