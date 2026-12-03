import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from './ui';
import { colors, radius, softShadow } from '../config/theme';

// Bitirilen kitapların alfabetik listesi. Perde + pencere yay gibi gelir, kapanırken yumuşakça solar.
export default function FinishedList({ books, onClose }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 8, tension: 80, useNativeDriver: true }).start();
  }, []);
  const close = () => Animated.timing(a, { toValue: 0, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onClose());

  const list = books
    .filter((b) => b.status === 'read')
    .slice()
    .sort((x, y) => x.title.localeCompare(y.title, 'tr'));

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={close}>
      <Animated.View style={[s.root, { opacity: a }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <Animated.View
          style={[
            s.card,
            softShadow,
            { transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }, { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] },
          ]}
        >
          <Text style={s.title}>Bitirilen kitaplar</Text>
          {list.length === 0 ? (
            <Text style={s.empty}>Henüz bitirdiğin bir kitap yok.</Text>
          ) : (
            <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
              {list.map((b, i) => (
                <View key={b.id} style={s.row}>
                  <View style={[s.dot, { backgroundColor: b.color }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.name} numberOfLines={2}>{b.title}</Text>
                    {b.author ? <Text style={s.author} numberOfLines={1}>{b.author}</Text> : null}
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
          <Button label="Kapat" tone="no" small onPress={close} style={{ marginTop: 14 }} />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 20 },
  title: { fontSize: 18, fontWeight: '900', color: colors.ink, marginBottom: 12 },
  empty: { fontSize: 14, fontWeight: '700', color: colors.inkSoft, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.bg, borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 12, marginBottom: 8 },
  dot: { width: 10, height: 22, borderRadius: 4 },
  name: { fontSize: 14, fontWeight: '900', color: colors.ink },
  author: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginTop: 1 },
});
