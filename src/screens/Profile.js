import React, { useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import Icon from '../components/Icon';
import AvatarPicker from '../components/AvatarPicker';
import ReadingChart from '../components/ReadingChart';
import FinishedList from '../components/FinishedList';
import { AVATARS, DEFAULT_AVATAR } from '../config/avatars';
import { colors, fontSize, radius, softShadow } from '../config/theme';
import { strings } from '../config/strings';
import { computeStats } from '../utils/stats';

export default function Profile() {
  const { books, profile, setName, setAvatar } = useStore();
  const [picking, setPicking] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false); // bitirilen kitaplar listesi
  const insets = useSafeAreaInsets();
  // Mum detayı kapanınca sayfa kısalır ve ekran yukarı kayardı: kapanan yükseklik kadar alt boşluk bırakılır,
  // kullanıcı yukarı kaydırınca boşluk kendiliğinden kalkar.
  const [extra, setExtra] = useState(0);
  const size = useRef({ content: 0, view: 0 });
  const scrollY = useRef(0);
  const keep = useRef(0);      // korunacak alt kenar: mum değişmeden önce ekranın alt çizgisinin sayfadaki konumu
  const extraRef = useRef(0);
  const refine = useRef(null);
  extraRef.current = extra;
  const st = computeStats(books);

  const cards = [
    { label: strings.sFinished, value: st.finished, bg: colors.actionYes, onPress: () => setListOpen(true) },
    { label: strings.sPages, value: st.pagesRead, bg: colors.actionInfo },
  ];

  return (
    <View style={{ flex: 1 }}>
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: 130 + extra, paddingHorizontal: 24 }}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={16}
      onLayout={(e) => (size.current.view = e.nativeEvent.layout.height)}
      onContentSizeChange={(_, h) => (size.current.content = h)}
      onScroll={(e) => {
        const y = e.nativeEvent.contentOffset.y;
        scrollY.current = y;
        if (keep.current && y + size.current.view <= size.current.content - extraRef.current) {
          keep.current = 0;
          if (extraRef.current) setExtra(0);
        }
      }}
    >
      <View style={s.top}>
        <View>
          <Pressable onPress={() => setPicking(true)} style={({ pressed }) => [s.avatar, softShadow, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
            <Image source={AVATARS[profile.avatar ?? DEFAULT_AVATAR]} style={s.avatarImg} />
          </Pressable>
          <View style={s.badge} pointerEvents="none">
            <Icon name="edit" size={15} color={colors.ink} />
          </View>
        </View>
        <TextInput
          value={profile.name}
          onChangeText={setName}
          placeholder={strings.namePlaceholder}
          placeholderTextColor={colors.inkSoft}
          style={s.name}
          maxLength={24}
        />
      </View>

      {/* resimleri önceden çözümler → seçici açılınca ikonlar beklemez */}
      <View pointerEvents="none" style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}>
        {AVATARS.map((src, i) => (
          <Image key={i} source={src} style={{ width: 1, height: 1 }} fadeDuration={0} />
        ))}
      </View>

      <AvatarPicker visible={picking} value={profile.avatar ?? DEFAULT_AVATAR} onPick={(i) => { setAvatar(i); setPicking(false); }} onClose={() => setPicking(false)} />

      <ReadingChart books={books} onCollapse={(h) => {
        // detay kapanmadan ÖNCE alt boşluk eklenir (ekran kaymasın); animasyon bitince gereken kadara indirilir
        keep.current = scrollY.current + size.current.view;
        setExtra((e) => e + h);
        clearTimeout(refine.current);
        refine.current = setTimeout(() => {
          if (!keep.current) return;
          const need = Math.max(0, Math.ceil(keep.current - (size.current.content - extraRef.current)));
          setExtra(need);
        }, 600);
      }} />

      <View style={s.grid}>
        {cards.map((c) => (
          <Pressable key={c.label} disabled={!c.onPress} onPress={c.onPress} style={({ pressed }) => [s.card, { backgroundColor: c.bg, transform: [{ scale: c.onPress && pressed ? 0.97 : 1 }] }]}>
            <Text style={s.num}>{c.value}</Text>
            <Text style={s.label}>{c.label}</Text>
          </Pressable>
        ))}
      </View>

    </ScrollView>
    {listOpen ? <FinishedList books={books} onClose={() => setListOpen(false)} /> : null}

    {/* sağ üstte ayarlar butonu */}
    <Pressable onPress={() => setSettingsOpen(true)} hitSlop={8} style={({ pressed }) => [s.gearBtn, { top: insets.top + 14, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      <Icon name="gear" size={22} color={colors.ink} />
    </Pressable>
    <Modal visible={settingsOpen} transparent animationType="fade" onRequestClose={() => setSettingsOpen(false)} statusBarTranslucent>
      <View style={s.sheetRoot}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setSettingsOpen(false)} />
        <View style={s.sheet}>
          <Text style={s.sheetTitle}>Ayarlar</Text>
          <Text style={s.sheetText}>Ayarlar burada olacak.</Text>
          <Pressable onPress={() => setSettingsOpen(false)} style={s.sheetBtn}>
            <Text style={s.sheetBtnText}>Kapat</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  gearBtn: { position: 'absolute', right: 24, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  sheetRoot: { flex: 1, justifyContent: 'center', padding: 28, backgroundColor: colors.overlay },
  sheet: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, alignItems: 'center' },
  sheetTitle: { fontSize: 20, fontWeight: '900', color: colors.ink },
  sheetText: { fontSize: 14, fontWeight: '600', color: colors.inkSoft, marginTop: 10, marginBottom: 18 },
  sheetBtn: { alignSelf: 'stretch', backgroundColor: colors.bg, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' },
  sheetBtnText: { fontSize: 15, fontWeight: '800', color: colors.ink },
  top: { alignItems: 'center', marginBottom: 22 },
  avatar: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.lavender, borderWidth: 4, borderColor: colors.surface, overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  badge: { position: 'absolute', right: 0, bottom: 2, width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primarySoft, borderWidth: 3, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 26, fontWeight: '900', color: colors.ink, marginTop: 14, textAlign: 'center', minWidth: 160, paddingVertical: 4 },
  tagline: { fontSize: fontSize.small, fontWeight: '700', color: colors.inkSoft },
  grid: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, borderRadius: radius.lg, padding: 18, minHeight: 110, justifyContent: 'space-between' },
  num: { fontSize: 34, fontWeight: '900', color: colors.ink },
  label: { fontSize: 13, fontWeight: '800', color: colors.ink, opacity: 0.65 },
});
