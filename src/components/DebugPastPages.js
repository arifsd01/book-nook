import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Calendar from './Calendar';
import ConfirmBox from './ConfirmBox';
import { Button, Chip, Field } from './ui';
import { colors, radius } from '../config/theme';
import { fmt, todayKey } from '../utils/dates';

// bugüne sayfa eklenmez (bugünü Okuma menüsü sayar): en geç dün
const yesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const TWO_DAYS = 2 * 24 * 3600 * 1000;

// ⚠️ GEÇİCİ DENEME ARACI: şu an okuduğun kitaba geçmiş bir güne sayfa ekler.
// İşin bitince Okuma ekranından <DebugPastPages /> satırını silmen yeterli.
// Ekranlar: 'main' (ekle) · 'list' (eklenenler: sil / düzelt) · 'edit' (bir kaydı düzelt)
export default function DebugPastPages({ books, pastLog = [], onAdd, onRemove, onEdit, onOpenChange }) {
  const [open, setOpen0] = useState(false);
  const [view, setView] = useState('main');
  const [asking, setAsking] = useState(null); // 'add' | 'edit' | { del: kayıt }
  const [editId, setEditId] = useState(null);
  const [bookId, setBookId] = useState(null);
  const [date, setDate] = useState(yesterdayKey());
  const [pages, setPages] = useState('');
  const [picking, setPicking] = useState(false);
  const [msg, setMsg] = useState('');
  const [same, setSame] = useState(false); // düzeltmede hiçbir şey değişmediyse bilgi satırı
  const { width: sw } = useWindowDimensions();
  const CW = 2 * Math.min(200, Math.floor((sw - 24) / 2)) - 24; // Kitaplığım'daki takvimle aynı genişlik
  const pa = useRef(new Animated.Value(0)).current; // takvim açılma animasyonu
  const vf = useRef(new Animated.Value(1)).current; // ekran değişim animasyonu

  const setOpen = (v) => {
    setOpen0(v);
    onOpenChange && onOpenChange(v);
  };
  const go = (v) => {
    // "Geçmiş güne sayfa ekle" penceresinin açılışıyla aynı his: yalnızca yumuşak solma / belirme (ölçek, kayma yok)
    if (v !== 'edit') setSame(false);
    Animated.timing(vf, { toValue: 0, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: false }).start(() => {
      setView(v);
      setMsg('');
      Animated.timing(vf, { toValue: 1, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: false }).start();
    });
  };

  // yalnızca şu an okunan kitaplar listelenir
  const reading = books.filter((b) => b.status === 'reading');
  const entry = editId ? pastLog.find((x) => x.id === editId) : null;
  const id = entry ? entry.bookId : bookId && reading.some((b) => b.id === bookId) ? bookId : reading[0] ? reading[0].id : null;
  const book = books.find((b) => b.id === id);
  const remaining = book ? Math.max(0, book.pages - (book.currentPage || 0)) + (entry ? entry.pages : 0) : 0;
  const entries = pastLog
    .filter((e) => !e.at || Date.now() - e.at < TWO_DAYS)
    .filter((e) => books.some((b) => b.id === e.bookId && b.status === 'reading'))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const openPick = () => {
    setSame(false);
    setPicking(true);
    pa.setValue(0);
    Animated.spring(pa, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  };
  const closePick = (cb) =>
    Animated.timing(pa, { toValue: 0, duration: 170, useNativeDriver: false }).start(() => {
      setPicking(false);
      cb && cb();
    });

  const check = (kind) => {
    const n = parseInt(pages, 10);
    if (kind === 'edit' && entry && date === entry.date && n === entry.pages) return setSame(true);
    if (!id || !date || !n) return setMsg('Kitap, tarih ve sayfa sayısı gerekli.');
    if (book && book.startDate && date < book.startDate) return setMsg(`Başlangıç tarihinden (${fmt(book.startDate)}) önceye sayfa eklenemez.`);
    setMsg('');
    setAsking(kind);
  };
  const confirmAdd = () => {
    onAdd(id, date, parseInt(pages, 10));
    setPages('');
  };
  const confirmEdit = () => {
    onEdit(editId, date, parseInt(pages, 10));
  };
  const startEdit = (e) => {
    setEditId(e.id);
    setDate(e.date);
    setPages(String(e.pages));
    setSame(false);
    go('edit');
  };
  const backToList = () => {
    setEditId(null);
    setPages('');
    setDate(yesterdayKey());
    go('list');
  };

  const form = (
    <>
      <Text style={s.heading}>{view === 'edit' ? 'Kaydı düzelt' : 'Geçmiş güne sayfa ekle'}</Text>
      {reading.length === 0 ? (
        <Text style={s.note}>Şu an okuduğun bir kitap yok.</Text>
      ) : (
        <>
          {view === 'edit' ? (
            <Text style={[s.note, { color: colors.ink, fontSize: 14 }]}>{book ? book.title : ''}</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
              {reading.map((b) => (
                <Chip key={b.id} label={b.title} active={b.id === id} activeColor={b.color} onPress={() => setBookId(b.id)} />
              ))}
            </ScrollView>
          )}
          <Pressable onPress={openPick} style={s.dateBox}>
            <Text style={s.dateLabel}>Tarih</Text>
            <Text style={s.dateValue}>{fmt(date)}</Text>
          </Pressable>
          <Field
            label="Okunan sayfa"
            value={pages}
            onChangeText={(t) => {
              const n = parseInt(t.replace(/[^0-9]/g, ''), 10);
              setPages(isNaN(n) ? '' : String(Math.min(n, remaining)));
              setSame(false);
            }}
            keyboardType="number-pad"
          />
          <Text style={s.note}>Kitapta kalan: {remaining} sayfa</Text>
          {same ? <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 14, marginBottom: 8 }}>Değişiklik yapmadınız.</Text> : null}
          {msg ? <Text style={s.err}>{msg}</Text> : null}
          {view === 'main' ? (
            <>
              <Button tone="warn" small label="Yanlış eklenen sayfayı düzenle/sil" onPress={() => go('list')} style={{ marginTop: 4, marginBottom: 10 }} />
              <View style={s.actions}>
                <Button label="Kapat" tone="no" small onPress={() => setOpen(false)} style={{ flex: 1 }} />
                <Button label="Ekle" tone="yes" small onPress={() => check('add')} style={{ flex: 1 }} />
              </View>
            </>
          ) : (
            <View style={[s.actions, { marginTop: 10 }]}>
              <Button label="Vazgeç" tone="no" small onPress={backToList} style={{ flex: 1 }} />
              <Button label="Güncelle" tone="yes" small onPress={() => check('edit')} style={{ flex: 1 }} />
            </View>
          )}
        </>
      )}
    </>
  );

  const list = (
    <>
      <Text style={s.heading}>Eklenen kayıtlar</Text>
      <Text style={s.note}>Kayıtlar eklendikten 2 gün sonra bu listeden silinir (eklenen sayfalar kitapta kalır).</Text>
      {entries.length === 0 ? (
        <Text style={s.note}>Henüz eklediğin bir kayıt yok.</Text>
      ) : (
        <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
          {entries.map((e) => {
            const b = books.find((x) => x.id === e.bookId);
            return (
              <View key={e.id} style={s.item}>
                <View style={{ flex: 1 }}>
                  <Text style={s.itemTitle} numberOfLines={1}>{b ? b.title : ''}</Text>
                  <Text style={s.itemSub}>{fmt(e.date)} · {e.pages} sayfa</Text>
                </View>
                <Pressable style={s.itemBtn} onPress={() => startEdit(e)}><Text style={s.itemBtnText}>Düzelt</Text></Pressable>
                <Pressable style={[s.itemBtn, { backgroundColor: colors.actionNo }]} onPress={() => setAsking({ del: e })}><Text style={s.itemBtnText}>Sil</Text></Pressable>
              </View>
            );
          })}
        </ScrollView>
      )}
      <Button label="Geri" tone="no" small onPress={() => go('main')} style={{ marginTop: 12 }} />
    </>
  );

  return (
    <View style={{ marginBottom: 16 }}>
      <Button tone="soft" small label="Geçmiş güne sayfa ekle" onPress={() => { setOpen(true); setView('main'); setMsg(''); setSame(false); setEditId(null); }} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        {/* arka perde + pencere birlikte solar / belirir: "Geçmiş güne sayfa ekle" butonuna basınca açılan pencerenin (Modal fade) birebir aynısı */}
        <Animated.View style={[s.root, { opacity: vf }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={s.card}>{view === 'list' ? list : form}</View>
        </Animated.View>
        {asking ? (
          asking === 'add' ? (
            <ConfirmBox
              animateOut
              yesIcon={null}
              successTitle="Başarıyla eklendi"
              title="Sayfalar eklensin mi?"
              text={`${fmt(date)} tarihine ${pages} sayfa eklenecek.`}
              yesLabel="Ekle"
              noLabel="Vazgeç"
              onYes={confirmAdd}
              onNo={() => setAsking(null)}
            />
          ) : asking === 'edit' ? (
            <ConfirmBox
              animateOut
              yesIcon={null}
              successTitle="Güncellendi"
              title="Kayıt güncellensin mi?"
              text={`${fmt(date)} tarihine ${pages} sayfa olarak kaydedilecek.`}
              yesLabel="Güncelle"
              noLabel="Vazgeç"
              onYes={confirmEdit}
              onNo={() => setAsking(null)}
              onDone={() => {
                setAsking(null);
                backToList();
              }}
            />
          ) : (
            <ConfirmBox
              animateOut
              yesIcon={null}
              successTitle="Silindi"
              title="Kayıt silinsin mi?"
              text={`${fmt(asking.del.date)} tarihindeki ${asking.del.pages} sayfa geri alınacak.`}
              yesLabel="Sil"
              noLabel="Vazgeç"
              onYes={() => onRemove(asking.del.id)}
              onNo={() => setAsking(null)}
            />
          )
        ) : null}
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
                <Calendar title="Tarih" value={date} min={book && book.startDate ? book.startDate : undefined} max={yesterdayKey()} onPick={(d) => closePick(() => d && setDate(d))} onClose={() => closePick()} />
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
  err: { fontSize: 13, fontWeight: '800', color: '#C0504D', marginBottom: 8 },
  dateBox: { backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, paddingVertical: 8, paddingHorizontal: 14, marginBottom: 12 },
  dateLabel: { fontSize: 11, fontWeight: '800', color: colors.inkSoft },
  dateValue: { fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.bg, borderRadius: radius.md, padding: 10, marginBottom: 8 },
  itemTitle: { fontSize: 14, fontWeight: '900', color: colors.ink },
  itemSub: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginTop: 2 },
  itemBtn: { paddingVertical: 7, paddingHorizontal: 11, borderRadius: 99, backgroundColor: colors.actionInfo },
  itemBtnText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  confirmWrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  confirmCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
});
