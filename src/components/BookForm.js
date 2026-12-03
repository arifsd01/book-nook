import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Calendar from './Calendar';
import Icon from './Icon';
import { Button, Field } from './ui';
import { bookPalette, colors, radius } from '../config/theme';
import { STATUSES } from '../config/settings';
import { strings } from '../config/strings';
import { fmt, todayKey } from '../utils/dates';

const NOCH = 'Değişiklik yapmadınız.'; // sayfa düzenlemedeki mesajla aynı yazı ve renk

// Hem "Kitap Ekle" hem "Kitabı Düzenle" için ortak, ortada duran sade form.
// inline: true → Modal açmadan, bulunduğu ekranın üstünde katman olarak açılır (açık kitabın üstünde kullanılır).
export default function BookForm({ visible, book, onSave, onDelete, onClose, inline }) {
  const editing = !!book;
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [pages, setPages] = useState('');
  const [status, setStatus] = useState('reading');
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [color, setColor] = useState(bookPalette[0]);
  const [rowW, setRowW] = useState(0); // tarih satırının genişliği
  const boxW = rowW ? (rowW - 10) / 2 : 0;
  const boxStyle = rowW ? { flex: 0, width: boxW } : null; // iki tarih kutusu hep aynı genişlikte
  const showDates = editing ? status !== 'later' : status === 'read';
  const dAnim = useRef(new Animated.Value(0)).current; // tarih bölümü aşağı doğru uzar
  const [dH, setDH] = useState(0);
  const eAnim = useRef(new Animated.Value(0)).current; // bitiş tarihi kutusu yana doğru açılır
  useEffect(() => {
    Animated.timing(eAnim, { toValue: status === 'read' ? 1 : 0, duration: 280, useNativeDriver: false }).start();
  }, [status]);
  useEffect(() => {
    Animated.timing(dAnim, { toValue: showDates ? 1 : 0, duration: 280, useNativeDriver: false }).start();
  }, [showDates]);
  const kb = useRef(new Animated.Value(0)).current; // klavye açılınca kartın yukarı kayması
  const cardH = useRef(0);
  const { height: winH } = useWindowDimensions();
  useEffect(() => {
    const ease = Easing.bezier(0.38, 0.7, 0.125, 1);
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      const overlap = (winH + cardH.current) / 2 - (winH - e.endCoordinates.height) + 16;
      const maxUp = Math.max(0, (winH - cardH.current) / 2 - 50);
      Animated.timing(kb, { toValue: -Math.min(Math.max(0, overlap), maxUp), duration: e.duration || 250, easing: ease, useNativeDriver: false }).start();
    });
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', (e) => {
      Animated.timing(kb, { toValue: 0, duration: e.duration || 250, easing: ease, useNativeDriver: false }).start();
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [winH]);
  const [picking, setPicking] = useState(null); // 'start' | 'end' | null
  const [confirming, setConfirming] = useState(false); // false | 'delete' | 'save'
  const pending = useRef(null); // onaylanınca kaydedilecek veri
  const [changeText, setChangeText] = useState('');
  const [err, setErr] = useState('');
  const { width: sw } = useWindowDimensions();
  // Kart, açık kitapla aynı genişlikte olsun (kitap = 2 × W)
  const CW = 2 * Math.min(200, Math.floor((sw - 24) / 2));
  const anim = useRef(new Animated.Value(0)).current;
  const cAnim = useRef(new Animated.Value(0)).current; // "emin misin" penceresi
  const pAnim = useRef(new Animated.Value(0)).current; // takvim penceresi

  // tatlı giriş: perde açılır gibi yumuşakça belirir
  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: false }).start();
  }, [visible]);

  // çıkış animasyonu bitince asıl işlemi yapar
  const leave = (cb) => {
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: false }).start(() => cb && cb());
  };

  useEffect(() => {
    if (!visible) return;
    setTitle(book ? book.title : '');
    setAuthor(book ? book.author : '');
    setPages(book ? String(book.pages) : '');
    setStatus(book ? book.status : 'reading');
    setStart(book ? book.startDate : null);
    setEnd(book ? book.endDate : null);
    setColor(book ? book.color : bookPalette[0]);
    dAnim.setValue(book && book.status !== 'later' ? 1 : 0);
    eAnim.setValue(book && book.status === 'read' ? 1 : 0);
    setPicking(null);
    setConfirming(false);
    setErr('');
  }, [visible, book]);


  const submit = () => {
    const p = parseInt(pages, 10);
    if (!title.trim()) return setErr(strings.errTitle);
    if (!p || p < 1) return setErr(strings.errPages);
    const data = { title, author, pages: p, status };
    if (!editing && status === 'read') {
      if (start && end && end < start) return setErr(strings.errRange);
      Object.assign(data, { startDate: start, endDate: end });
    }
    if (editing) {
      if (start && end && end < start) return setErr(strings.errRange);
      Object.assign(data, { startDate: start, endDate: end, color });
      if (book.status === 'read' && status !== 'read') data.currentPage = 0;
    }
    // ekleme: bekletmeden kaydet (kutlama sahnesi hemen gelsin)
    if (!editing) return onSave(data);
    // düzenleme: neyin değiştiğini bul; değişiklik yoksa uyar, varsa onay iste
    const ch = [];
    if (data.title.trim() !== book.title) ch.push('kitap adı');
    if ((data.author || '') !== (book.author || '')) ch.push('yazar');
    if (data.pages !== book.pages) ch.push('sayfa sayısı');
    if (data.status !== book.status) ch.push('durum');
    if ((data.startDate || null) !== (book.startDate || null)) ch.push('başlangıç tarihi');
    if ((data.endDate || null) !== (book.endDate || null)) ch.push('bitiş tarihi');
    if (data.color !== book.color) ch.push('kapak rengi');
    if (!ch.length) return setErr(NOCH);
    const q = ch.map((c) => `“${c}”`);
    const list = q.length === 1 ? q[0] : `${q.slice(0, -1).join(', ')} ve ${q[q.length - 1]}`;
    pending.current = data;
    setChangeText(`${list} değişikliği yaptınız.`);
    setConfirming('save');
  };

  // "Emin misin?" penceresi: formun ÜSTÜNDE animasyonla açılır, form yerinde kalır
  useEffect(() => {
    if (!confirming) return;
    cAnim.setValue(0);
    Animated.spring(cAnim, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  }, [confirming]);
  const closeConfirm = () =>
    Animated.timing(cAnim, { toValue: 0, duration: 170, useNativeDriver: false }).start(() => setConfirming(false));
  const confirmSave = () =>
    Animated.parallel([
      Animated.timing(cAnim, { toValue: 0, duration: 180, useNativeDriver: false }),
      Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: false }),
    ]).start(() => onSave(pending.current));
  const confirmYes = () =>
    Animated.parallel([
      Animated.timing(cAnim, { toValue: 0, duration: 180, useNativeDriver: false }),
      Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: false }),
    ]).start(() => onDelete(book));
  const cFade = cAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const cScale = cAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const cLift = cAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  // Takvim: formun üstünde animasyonla açılır, animasyonla kapanır
  useEffect(() => {
    if (!picking) return;
    pAnim.setValue(0);
    Animated.spring(pAnim, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  }, [picking]);
  const closePick = (cb) =>
    Animated.timing(pAnim, { toValue: 0, duration: 170, useNativeDriver: false }).start(() => {
      setPicking(null);
      cb && cb();
    });
  const pFade = pAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const pScale = pAnim.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] });
  const pLift = pAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  const fade = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const lift = anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  const content = (
    <View style={s.root}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: inline ? 'transparent' : colors.overlay, opacity: fade }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => leave(onClose)} />
      </Animated.View>
      <Animated.View onLayout={(e) => (cardH.current = e.nativeEvent.layout.height)} style={[s.card, { width: CW, opacity: fade, transform: [{ translateY: kb }, { translateY: lift }, { scale }] }]}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={s.heading}>{editing ? strings.editBook : strings.addBook}</Text>

              <Field label={strings.fTitle} value={title} onChangeText={setTitle} />
              <Field label={strings.fAuthor} value={author} onChangeText={setAuthor} />
              <Field label={strings.fPages} value={pages} onChangeText={(t) => setPages(t.replace(/[^0-9]/g, ''))} keyboardType="number-pad" />

              <View style={s.statusRow}>
                {STATUSES.map((st) => {
                  const on = status === st.key;
                  return (
                    <Pressable key={st.key} onPress={() => setStatus(st.key)} style={[s.status, on && s.statusOn]}>
                      <Icon name={st.icon} size={15} color={colors.ink} filled={on} />
                      <Text style={[s.statusText, on && { color: colors.ink }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{st.short}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Animated.View
                pointerEvents={showDates ? 'auto' : 'none'}
                style={{ height: dH ? dAnim.interpolate({ inputRange: [0, 1], outputRange: [0, dH] }) : 0, opacity: dAnim, overflow: 'hidden' }}
              >
                <View style={{ position: 'absolute', left: 0, right: 0, top: 0 }} onLayout={(e) => setDH(Math.round(e.nativeEvent.layout.height))}>
                  <View style={s.dates} onLayout={(e) => setRowW(e.nativeEvent.layout.width)}>
                    <DateBox label={strings.fStart} value={start} onPress={() => setPicking('start')} style={boxStyle} />
                    <Animated.View
                      style={{
                        width: eAnim.interpolate({ inputRange: [0, 1], outputRange: [0, boxW] }),
                        marginLeft: eAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 10] }),
                        opacity: eAnim,
                        overflow: 'hidden',
                      }}
                    >
                      <DateBox label={strings.fEnd} value={end} onPress={() => setPicking('end')} style={{ flex: 0, width: boxW }} />
                    </Animated.View>
                  </View>
                </View>
              </Animated.View>

              {editing ? (
                <View style={s.swatches}>
                  {bookPalette.map((c) => (
                    <Pressable key={c} onPress={() => setColor(c)} style={[s.swatch, { backgroundColor: c }, color === c && s.swatchOn]} />
                  ))}
                </View>
              ) : null}

              {err ? <Text style={s.err}>{err}</Text> : null}

              <View style={s.actions}>
                <Button label={strings.cancel} tone="no" onPress={() => leave(onClose)} style={{ flex: 1 }} />
                <Button label={strings.save} tone="yes" onPress={submit} style={{ flex: 1 }} />
              </View>
              {editing ? (
                <Pressable onPress={() => setConfirming('delete')} style={s.del}>
                  <Text style={s.delText}>{strings.remove}</Text>
                </Pressable>
              ) : null}
            </ScrollView>
        {picking ? (
          <View style={[StyleSheet.absoluteFill, { borderRadius: radius.xl, overflow: 'hidden' }]}>
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim, opacity: pFade }]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={() => closePick()} />
            </Animated.View>
            <View style={s.confirmWrap} pointerEvents="box-none">
              <Animated.View style={[s.confirmCard, { opacity: pFade, transform: [{ translateY: pLift }, { scale: pScale }] }]}>
                <Calendar
                  title={picking === 'start' ? strings.fStart : strings.fEnd}
                  value={picking === 'start' ? start : end}
                  min={picking === 'end' ? start || undefined : undefined}
                  max={picking === 'start' ? end || todayKey() : todayKey()}
                  onPick={(d) => closePick(() => (picking === 'start' ? setStart(d) : setEnd(d)))}
                  onClose={() => closePick()}
                />
              </Animated.View>
            </View>
          </View>
        ) : null}
        {confirming ? (
          <View style={[StyleSheet.absoluteFill, { borderRadius: radius.xl, overflow: 'hidden' }]}>
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim, opacity: cFade }]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={closeConfirm} />
            </Animated.View>
            <View style={s.confirmWrap} pointerEvents="box-none">
              <Animated.View style={[s.confirmCard, { opacity: cFade, transform: [{ translateY: cLift }, { scale: cScale }] }]}>
                {confirming === 'save' ? (
                  <>
                    <Text style={s.heading}>Değişiklikler kaydedilsin mi?</Text>
                    <Text style={s.confirmText}>{changeText}</Text>
                    <View style={s.actions}>
                      <Button label="Vazgeç" tone="no" onPress={closeConfirm} style={{ flex: 1 }} />
                      <Button label="Kaydet" tone="yes" onPress={confirmSave} style={{ flex: 1 }} />
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={s.heading}>{strings.confirmTitle}</Text>
                    <Text style={s.confirmText}>“{book && book.title}” {strings.confirmText}</Text>
                    <View style={s.actions}>
                      <Button label={strings.confirmNo} tone="no" onPress={closeConfirm} style={{ flex: 1 }} />
                      <Button label={strings.confirmYes} tone="danger" icon="trash" onPress={confirmYes} style={{ flex: 1 }} />
                    </View>
                  </>
                )}
              </Animated.View>
            </View>
          </View>
        ) : null}
      </Animated.View>

    </View>
  );

  if (inline) return visible ? <View style={StyleSheet.absoluteFill}>{content}</View> : null;
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={() => leave(onClose)} statusBarTranslucent>
      {content}
    </Modal>
  );
}

function DateBox({ label, value, onPress, style }) {
  return (
    <Pressable onPress={onPress} style={[s.dateBox, style]}>
      <Text style={s.dateLabel}>{label}</Text>
      <Text style={[s.dateValue, !value && { color: colors.inkSoft }]}>{value ? fmt(value) : strings.pickDate}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  noChange: { fontSize: 13, fontWeight: '700', color: '#C0504D', marginTop: 4, marginBottom: 8 },
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 20,
    maxHeight: '90%',
  },
  heading: { fontSize: 20, fontWeight: '900', color: colors.ink, marginBottom: 14 },
  statusRow: { flexDirection: 'row', gap: 6 },
  status: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: radius.lg,
    backgroundColor: colors.bg,
    borderWidth: 2,
    borderColor: colors.line,
  },
  statusOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  statusText: { fontSize: 12, fontWeight: '800', color: colors.inkSoft, maxWidth: '100%' },
  dates: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  dateBox: { flex: 1, backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, paddingVertical: 8, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  dateLabel: { textAlign: 'center', fontSize: 11, fontWeight: '800', color: colors.inkSoft },
  dateValue: { textAlign: 'center', fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 2 },
  swatches: { flexDirection: 'row', gap: 5, marginTop: 14 },
  swatch: { flex: 1, aspectRatio: 1, borderRadius: 99, borderWidth: 2.5, borderColor: 'transparent' },
  swatchOn: { borderColor: colors.ink },
  confirmWrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 12 },
  confirmCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  confirmText: { fontSize: 15, fontWeight: '700', color: colors.inkSoft, lineHeight: 22 },
  err: { color: colors.danger, fontWeight: '700', marginTop: 12 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  del: { alignSelf: 'center', marginTop: 14, backgroundColor: colors.danger, borderRadius: 99, paddingVertical: 7, paddingHorizontal: 16 }, // "Evet, sil" butonuyla aynı renk
  delText: { color: colors.ink, fontWeight: '800', fontSize: 13 },
});
