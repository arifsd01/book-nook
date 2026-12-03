import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import BookOpen from '../components/BookOpen';
import BookCover from '../components/BookCover';
import FinishScene from '../components/FinishScene';
import ConfirmBox from '../components/ConfirmBox';
import Icon from '../components/Icon';
import { LeftPage, ReadingRight } from '../components/BookPages';
import DebugPastPages from '../components/DebugPastPages';
import { ProgressBar } from '../components/ui';
import { colors, fontSize, radius, softShadow } from '../config/theme';
import { strings } from '../config/strings';
import { shade } from '../utils/color';
import { pagesToday } from '../utils/stats';

export default function Reading() {
  const { books, setPage, finishBook, addPastPages, removePastPages, editPastPages, pastLog } = useStore();
  const [pastOpen, setPastOpen] = useState(false); // geçmiş güne sayfa ekleme ekranı açıkken bitirme sahnesi beklesin
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState(null); // { id, origin }
  const [done, setDone] = useState(null);
  const [asking, setAsking] = useState(false); // "Kitabı bitirdin mi?" onayı
  const reading = books.filter((b) => b.status === 'reading');
  const selected = sel ? books.find((b) => b.id === sel.id) : null;
  const total = reading.reduce((a, b) => a + pagesToday(b), 0);

  // kitabı bitir: kitap kapanma animasyonu olmadan doğrudan kutlama sahnesine geçer
  const completeBook = (id) => {
    const finished = finishBook(id);
    setAsking(false);
    setSel(null);
    if (finished) setDone(finished);
  };

  // sayfa sayısına ulaşan kitap (kaydetmeden, deneme aracından da olsa) doğrudan bitirme sahnesine geçer
  useEffect(() => {
    const doneBook = books.find((b) => b.status === 'reading' && b.currentPage >= b.pages && !(sel && sel.id === b.id));
    if (pastOpen) return;
    if (doneBook) completeBook(doneBook.id);
  }, [books, sel, pastOpen]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 130, paddingHorizontal: 24 }} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>{strings.readingTitle}</Text>
        <Text style={s.sub}>{strings.readingSub}</Text>

        {reading.length > 0 && total > 0 ? (
          <View style={s.todayBox}>
            <Text style={s.todayText}>{`${strings.todayTotal} ${total} ${strings.todayUnit}`}</Text>
          </View>
        ) : null}

        {reading.map((b) => (
          <ReadingCard key={b.id} book={b} onOpen={(origin) => setSel({ id: b.id, origin })} />
        ))}

        {/* ⚠️ geçici deneme aracı — işin bitince bu satırı sil */}
        <DebugPastPages books={books} pastLog={pastLog} onAdd={addPastPages} onRemove={removePastPages} onEdit={editPastPages} onOpenChange={setPastOpen} />

        {reading.length === 0 ? (
          <View style={s.empty}>
            <Icon name="reading" size={54} color={colors.primary} />
            <Text style={s.emptyTitle}>{strings.emptyReadingTitle}</Text>
            <Text style={s.emptyText}>{strings.emptyReadingText}</Text>
          </View>
        ) : (
          <Text style={s.hint}>{strings.tapToUpdate}</Text>
        )}
      </ScrollView>

      {selected ? (
        <BookOpen
          key={selected.id}
          book={selected}
          origin={sel.origin}
          onClosed={() => setSel(null)}
          left={() => <LeftPage book={selected} progress />}
          overlay={
            asking ? (
              <ConfirmBox
                animateOut="no"
                title={strings.finishAskTitle}
                text={strings.finishAskText}
                yesLabel={strings.finishAskYes}
                yesIcon={null}
                noLabel={strings.finishAskNo}
                onYes={() => completeBook(selected.id)}
                onNo={() => setAsking(false)}
              />
            ) : null
          }
          right={(api) => (
            <ReadingRight
              book={selected}
              onSave={(p) => {
                // sayfa sonuna gelindiyse önce onay sor (Evet'e basınca bitirme sahnesi)
                if (p >= selected.pages) return setAsking(true);
                setPage(selected.id, p);
                api.close();
              }}
              onFinish={() => setAsking(true)}
            />
          )}
        />
      ) : null}

      {done ? <FinishScene inline book={done} onDone={() => setDone(null)} /> : null}
    </View>
  );
}

function ReadingCard({ book, onOpen }) {
  const ref = useRef(null);
  const [tw, setTw] = useState({ a: 0, b: 0 }); // ilerleme yazısı ve okuma bilgisi yazısı genişlikleri
  const gw = tw.a && tw.b ? Math.ceil(Math.max(tw.a, tw.b + 22)) : undefined; // ikisi de aynı, yazıya göre en dar genişlik
  const today = pagesToday(book);
  const dark = shade(book.color, -0.14);
  const press = () => {
    if (ref.current && ref.current.measureInWindow) ref.current.measureInWindow((x, y, w, h) => onOpen({ x, y, w, h }));
    else onOpen(null);
  };
  return (
    <View style={[s.card, softShadow]}>
      <Pressable ref={ref} onPress={press} style={({ pressed }) => [s.cover, { backgroundColor: book.color, borderColor: dark, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
        <BookCover book={book} k={1} />
      </Pressable>
      {/* kitap adından alttaki okuma bilgisine kadar: üst çizgi kapağın üstüyle, alt çizgi kapağın altıyla aynı; aralar eşit */}
      <View style={s.info}>
        <Text style={s.bookTitle} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>{book.title}</Text>
        {book.author ? <Text style={s.author} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{book.author}</Text> : null}
        <View style={{ width: gw }}>
          <Text style={[s.progress, { alignSelf: 'center' }]} onLayout={(e) => { const w = e.nativeEvent.layout.width; setTw((t) => (Math.abs(t.a - w) < 0.5 ? t : { ...t, a: w })); }}>{book.currentPage} / {book.pages} {strings.pagesUnit}</Text>
          <ProgressBar value={book.currentPage / book.pages} color={book.color} outlined />
        </View>
        <View style={[s.pill, { width: gw }, today > 0 && { backgroundColor: colors.mint }]}>
          <Text style={s.pillText} onLayout={(e) => { const w = e.nativeEvent.layout.width; setTw((t) => (Math.abs(t.b - w) < 0.5 ? t : { ...t, b: w })); }}>{today > 0 ? strings.todayRead(today) : strings.readNothing}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: fontSize.title, fontWeight: '900', color: colors.ink },
  sub: { fontSize: fontSize.body, fontWeight: '700', color: colors.inkSoft, marginTop: 2, marginBottom: 18 },
  todayBox: { alignItems: 'center', backgroundColor: colors.sun, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 20, marginBottom: 16 },
  todayText: { fontSize: 18, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 14 },
  info: { flex: 1, height: 150, justifyContent: 'space-between', alignItems: 'center' },
  cover: {
    width: 97, // açılan kapakla aynı en/boy oranı (1 : 1.55)
    height: 150,
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    borderWidth: 1.5,
  },
  coverInner: { position: 'absolute', top: 6, left: 8, right: 6, bottom: 6, borderWidth: 1.5, borderRadius: 6, opacity: 0.55 },
  ribbon: { position: 'absolute', top: 0, right: 13, width: 8, height: 19, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  coverTop: { flex: 14, justifyContent: 'flex-start', alignItems: 'center' },
  coverBottom: { flex: 9, justifyContent: 'flex-start', alignItems: 'center' },
  coverLine: { alignSelf: 'center', width: 40, height: 3, borderRadius: 2, opacity: 0.7, marginVertical: 7 },
  coverTitle: { fontSize: 12, lineHeight: 14, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  coverAuthor: { fontSize: 10.5, lineHeight: 12, fontWeight: '700', color: colors.ink, opacity: 0.7, textAlign: 'center' },
  bookTitle: { fontSize: 16, lineHeight: 20, fontWeight: '900', color: colors.ink, textAlign: 'center', includeFontPadding: false },
  author: { fontSize: 13, lineHeight: 16, fontWeight: '700', color: colors.inkSoft, textAlign: 'center' },
  progress: { fontSize: 12, fontWeight: '800', color: colors.inkSoft, marginBottom: 5, textAlign: 'center' },
  pill: { alignSelf: 'center', alignItems: 'center', backgroundColor: colors.bg, borderRadius: 99, paddingVertical: 5, paddingHorizontal: 11 },
  pillText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  hint: { textAlign: 'center', fontSize: 13, fontWeight: '700', color: colors.inkSoft, marginTop: 6 },
  empty: { alignItems: 'center', paddingVertical: 50, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '900', color: colors.ink, marginTop: 6 },
  emptyText: { fontSize: 14, fontWeight: '600', color: colors.inkSoft, textAlign: 'center', paddingHorizontal: 20, lineHeight: 20 },
});
