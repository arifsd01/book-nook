import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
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
  const [picking, setPicking] = useState(null); // 'start' | 'end' | null
  const [confirming, setConfirming] = useState(false);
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
    setPicking(null);
    setConfirming(false);
    setErr('');
  }, [visible, book]);

  const submit = () => {
    const p = parseInt(pages, 10);
    if (!title.trim()) return setErr(strings.errTitle);
    if (!p || p < 1) return setErr(strings.errPages);
    const data = { title, author, pages: p, status };
    if (editing) {
      if (start && end && end < start) return setErr(strings.errRange);
      Object.assign(data, { startDate: start, endDate: end, color });
      if (book.status === 'read' && status !== 'read') data.currentPage = 0;
    }
    // ekleme: bekletmeden kaydet (kutlama sahnesi hemen gelsin); düzenleme: önce form kapanır
    if (!editing) return onSave(data);
    leave(() => onSave(data));
  };

  // "Emin misin?" penceresi: formun ÜSTÜNDE animasyonla açılır, form yerinde kalır
  useEffect(() => {
    if (!confirming) return;
    cAnim.setValue(0);
    Animated.spring(cAnim, { toValue: 1, friction: 8, tension: 80, useNativeDriver: false }).start();
  }, [confirming]);
  const closeConfirm = () =>
    Animated.timing(cAnim, { toValue: 0, duration: 170, useNativeDriver: false }).start(() => setConfirming(false));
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
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={s.root}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: inline ? 'transparent' : colors.overlay, opacity: fade }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => leave(onClose)} />
      </Animated.View>
      <Animated.View style={[s.card, { width: CW, opacity: fade, transform: [{ translateY: lift }, { scale }] }]}>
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

              {editing && status !== 'later' ? (
                <View style={s.dates}>
                  <DateBox label={strings.fStart} value={start} onPress={() => setPicking('start')} />
                  {status === 'read' ? (
                    <DateBox label={strings.fEnd} value={end} onPress={() => setPicking('end')} />
                  ) : null}
                </View>
              ) : null}

              {editing ? (
                <View style={s.swatches}>
                  {bookPalette.map((c) => (
                    <Pressable key={c} onPress={() => setColor(c)} style={[s.swatch, { backgroundColor: c }, color === c && s.swatchOn]} />
                  ))}
                </View>
              ) : null}

              {err ? <Text style={s.err}>{err}</Text> : null}

              <View style={s.actions}>
                <Button label={strings.cancel} tone="soft" onPress={() => leave(onClose)} style={{ flex: 1 }} />
                <Button label={strings.save} tone="primary" icon="check" onPress={submit} style={{ flex: 1 }} />
              </View>
              {editing ? (
                <Pressable onPress={() => setConfirming(true)} style={s.del}>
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
                <Text style={s.heading}>{strings.confirmTitle}</Text>
                <Text style={s.confirmText}>“{book && book.title}” {strings.confirmText}</Text>
                <View style={s.actions}>
                  <Button label={strings.confirmNo} tone="soft" onPress={closeConfirm} style={{ flex: 1 }} />
                  <Button label={strings.confirmYes} tone="danger" icon="trash" onPress={confirmYes} style={{ flex: 1 }} />
                </View>
              </Animated.View>
            </View>
          </View>
        ) : null}
      </Animated.View>

    </KeyboardAvoidingView>
  );

  if (inline) return visible ? <View style={StyleSheet.absoluteFill}>{content}</View> : null;
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={() => leave(onClose)} statusBarTranslucent>
      {content}
    </Modal>
  );
}

function DateBox({ label, value, onPress }) {
  return (
    <Pressable onPress={onPress} style={s.dateBox}>
      <Text style={s.dateLabel}>{label}</Text>
      <Text style={[s.dateValue, !value && { color: colors.inkSoft }]}>{value ? fmt(value) : strings.pickDate}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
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
  dates: { flexDirection: 'row', gap: 10, marginTop: 14 },
  dateBox: { flex: 1, backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, paddingVertical: 8, paddingHorizontal: 14 },
  dateLabel: { fontSize: 11, fontWeight: '800', color: colors.inkSoft },
  dateValue: { fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 2 },
  swatches: { flexDirection: 'row', gap: 5, marginTop: 14 },
  swatch: { flex: 1, aspectRatio: 1, borderRadius: 99, borderWidth: 2.5, borderColor: 'transparent' },
  swatchOn: { borderColor: colors.ink },
  confirmWrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 12 },
  confirmCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  confirmText: { fontSize: 15, fontWeight: '700', color: colors.inkSoft, lineHeight: 22 },
  err: { color: colors.danger, fontWeight: '700', marginTop: 12 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  del: { alignItems: 'center', paddingTop: 14 },
  delText: { color: colors.danger, fontWeight: '800', fontSize: 13 },
});
