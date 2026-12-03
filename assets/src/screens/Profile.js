import React, { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import Icon from '../components/Icon';
import AvatarPicker from '../components/AvatarPicker';
import ReadingChart from '../components/ReadingChart';
import DebugPastPages from '../components/DebugPastPages';
import { AVATARS, DEFAULT_AVATAR } from '../config/avatars';
import { colors, fontSize, radius, softShadow } from '../config/theme';
import { strings } from '../config/strings';
import { computeStats } from '../utils/stats';

export default function Profile() {
  const { books, profile, setName, setAvatar, addPastPages } = useStore();
  const [picking, setPicking] = useState(false);
  const insets = useSafeAreaInsets();
  // Mum detayı kapanınca sayfa kısalır ve ekran yukarı kayardı: kapanan yükseklik kadar alt boşluk bırakılır,
  // kullanıcı yukarı kaydırınca boşluk kendiliğinden kalkar.
  const [extra, setExtra] = useState(0);
  const size = useRef({ content: 0, view: 0 });
  const st = computeStats(books);

  const cards = [
    { label: strings.sFinished, value: st.finished, bg: colors.primarySoft },
    { label: strings.sPages, value: st.pagesRead, bg: colors.mint },
  ];

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: 130 + extra, paddingHorizontal: 24 }}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={16}
      onLayout={(e) => (size.current.view = e.nativeEvent.layout.height)}
      onContentSizeChange={(_, h) => (size.current.content = h)}
      onScroll={(e) => {
        if (extra > 0 && e.nativeEvent.contentOffset.y <= size.current.content - extra - size.current.view) setExtra(0);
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

      <ReadingChart books={books} onCollapse={(h) => setExtra(h)} />

      {/* ⚠️ geçici deneme aracı — işin bitince bu satırı sil */}
      <DebugPastPages books={books} onAdd={addPastPages} />

      <View style={s.grid}>
        {cards.map((c) => (
          <View key={c.label} style={[s.card, { backgroundColor: c.bg }]}>
            <Text style={s.num}>{c.value}</Text>
            <Text style={s.label}>{c.label}</Text>
          </View>
        ))}
      </View>

    </ScrollView>
  );
}

const s = StyleSheet.create({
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
