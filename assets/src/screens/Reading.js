import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import BookOpen from '../components/BookOpen';
import FinishScene from '../components/FinishScene';
import ConfirmBox from '../components/ConfirmBox';
import Icon from '../components/Icon';
import { LeftPage, ReadingRight } from '../components/BookPages';
import { ProgressBar } from '../components/ui';
import { colors, fontSize, radius, softShadow } from '../config/theme';
import { strings } from '../config/strings';
import { shade } from '../utils/color';
import { pagesToday } from '../utils/stats';

export default function Reading() {
  const { books, setPage, finishBook } = useStore();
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
    if (doneBook) completeBook(doneBook.id);
  }, [books, sel]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 130, paddingHorizontal: 24 }} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>{strings.readingTitle}</Text>
        <Text style={s.sub}>{strings.readingSub}</Text>

        {reading.length > 0 ? (
          <View style={s.todayBox}>
            <Text style={s.todayText}>{`${strings.todayTotal} ${total} ${strings.todayUnit}`}</Text>
          </View>
        ) : null}

        {reading.map((b) => (
          <ReadingCard key={b.id} book={b} onOpen={(origin) => setSel({ id: b.id, origin })} />
        ))}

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
                title={strings.finishAskTitle}
                text={strings.finishAskText}
                yesLabel={strings.finishAskYes}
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
  const today = pagesToday(book);
  const dark = shade(book.color, -0.14);
  const press = () => {
    if (ref.current && ref.current.measureInWindow) ref.current.measureInWindow((x, y, w, h) => onOpen({ x, y, w, h }));
    else onOpen(null);
  };
  return (
    <View style={[s.card, softShadow]}>
      <Pressable ref={ref} onPress={press} style={({ pressed }) => [s.cover, { backgroundColor: book.color, borderColor: dark, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
        <View style={s.coverTop}>
          <Text style={s.coverTitle} numberOfLines={4} adjustsFontSizeToFit minimumFontScale={0.6}>{book.title}</Text>
        </View>
        <View style={[s.coverLine, { backgroundColor: dark }]} />
        <View style={s.coverBottom}>
          <Text style={s.coverAuthor} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.6}>{book.author}</Text>
        </View>
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={s.bookTitle} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.7}>{book.title}</Text>
        {book.author ? <Text style={s.author} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>{book.author}</Text> : null}
        <View style={{ marginTop: 8 }}>
          <ProgressBar value={book.currentPage / book.pages} color={book.color} />
          <Text style={s.progress}>{book.currentPage} / {book.pages} {strings.pagesUnit}</Text>
        </View>
        <View style={[s.pill, today > 0 && { backgroundColor: colors.mint }]}>
          <Text style={s.pillText}>{today > 0 ? strings.todayRead(today) : strings.readNothing}</Text>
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
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 196, backgroundColor: colors.surface, borderRadius: radius.lg, padding: 14, marginBottom: 14 },
  cover: { width: 104, height: 150, borderRadius: 10, borderWidth: 1.5, paddingHorizontal: 8, paddingVertical: 10 },
  coverTop: { flex: 14, justifyContent: 'flex-start', alignItems: 'center' },
  coverBottom: { flex: 9, justifyContent: 'flex-start', alignItems: 'center' },
  coverLine: { alignSelf: 'center', width: 40, height: 3, borderRadius: 2, opacity: 0.7, marginVertical: 7 },
  coverTitle: { fontSize: 12, lineHeight: 14, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  coverAuthor: { fontSize: 10.5, lineHeight: 12, fontWeight: '700', color: colors.ink, opacity: 0.7, textAlign: 'center' },
  bookTitle: { fontSize: 16, lineHeight: 20, fontWeight: '900', color: colors.ink },
  author: { fontSize: 13, lineHeight: 16, fontWeight: '700', color: colors.inkSoft, marginTop: 2 },
  progress: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginTop: 6 },
  pill: { alignSelf: 'flex-start', backgroundColor: colors.bg, borderRadius: 99, paddingVertical: 5, paddingHorizontal: 11, marginTop: 10 },
  pillText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  hint: { textAlign: 'center', fontSize: 13, fontWeight: '700', color: colors.inkSoft, marginTop: 6 },
  empty: { alignItems: 'center', paddingVertical: 50, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '900', color: colors.ink, marginTop: 6 },
  emptyText: { fontSize: 14, fontWeight: '600', color: colors.inkSoft, textAlign: 'center', paddingHorizontal: 20, lineHeight: 20 },
});
