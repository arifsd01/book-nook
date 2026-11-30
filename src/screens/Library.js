import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import Bookcase from '../components/Bookcase';
import BookOpen from '../components/BookOpen';
import BookForm from '../components/BookForm';
import DeleteScene from '../components/DeleteScene';
import FinishScene from '../components/FinishScene';
import { DetailRight, LeftPage } from '../components/BookPages';
import { RoundButton } from '../components/ui';
import { colors, fontSize, radius } from '../config/theme';
import { strings } from '../config/strings';
import { computeStats } from '../utils/stats';

export default function Library() {
  const { books, addBook, updateBook, deleteBook } = useStore();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState(null);       // { id, origin }
  const [editing, setEditing] = useState(null);
  const [delReq, setDelReq] = useState(null); // açık kitabı kapattırma isteği
  const [trash, setTrash] = useState(null);   // çöp kutusu sahnesindeki kitap
  const [hideBook, setHideBook] = useState(false);
  const [added, setAdded] = useState(null);   // yeni eklenen kitap sahnesi
  const stats = computeStats(books);

  // çöp kutusu sahnesi bitti: perde kaybolur, kitap kitaplıktan silinir
  const finishDelete = (b) => {
    setTrash(null);
    setDelReq({
      mode: 'fade',
      after: () => {
        deleteBook(b.id);
        setHideBook(false);
        setDelReq(null);
      },
    });
  };
  const selected = sel ? books.find((b) => b.id === sel.id) : null;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <Text style={s.title}>{strings.libraryTitle}</Text>
          <RoundButton icon="plus" size={48} onPress={() => setAdding(true)} />
        </View>

        <Bookcase books={books} onBookPress={(b, origin) => setSel({ id: b.id, origin })} />

        <View style={s.stats}>
          <Stat value={stats.total} label={strings.statBooks} bg={colors.primarySoft} />
          <Stat value={stats.totalPages} label={strings.statPages} bg={colors.mint} />
          <Stat value={stats.reading} label={strings.statReading} bg={colors.lavender} />
        </View>
      </ScrollView>

      {selected ? (
        <BookOpen
          key={selected.id}
          book={selected}
          origin={sel.origin}
          onClosed={() => setSel(null)}
          closeRequest={delReq}
          hideBook={hideBook}
          onGear={() => setEditing(selected)}
          left={() => <LeftPage book={selected} />}
          right={() => <DetailRight book={selected} />}
          overlay={
            editing ? (
              // ayar formu, açık kitabın ÜSTÜNDE katman olarak açılır; kitap hiç kapanmaz (perde arkasındaki pencere gibi)
              <BookForm
                inline
                visible
                book={editing}
                onClose={() => setEditing(null)}
                onSave={(d) => {
                  updateBook(editing.id, d);
                  setEditing(null);
                }}
                onDelete={(b) => {
                  // form kapanır → kapak kapanır (kitap ortada kalır) → hemen çöp kutusuna düşer
                  setEditing(null);
                  setDelReq({
                    mode: 'fold',
                    after: () => {
                      setHideBook(true);
                      setTrash(b);
                    },
                  });
                }}
              />
            ) : trash ? (
              <DeleteScene book={trash} onDone={() => finishDelete(trash)} />
            ) : null
          }
        />
      ) : null}

      <BookForm
        visible={adding}
        onClose={() => setAdding(false)}
        onSave={(d) => {
          const b = addBook(d);
          setAdding(false);
          // form kapanırken sahne hemen açılmasın (iOS'ta iki pencere çakışmasın)
          setTimeout(() => setAdded(b), 250);
        }}
      />
      {added ? (
        <FinishScene
          book={added}
          title={strings.addedTitle}
          text={strings.addedText}
          btn={strings.addedBtn}
          meta={`${added.pages} ${strings.pagesUnit}`}
          onDone={() => setAdded(null)}
        />
      ) : null}
    </View>
  );
}

function Stat({ value, label, bg }) {
  return (
    <View style={[s.stat, { backgroundColor: bg }]}>
      <Text style={s.statNum}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 18 },
  title: { fontSize: fontSize.title, fontWeight: '900', color: colors.ink },
  stats: { flexDirection: 'row', gap: 10, paddingHorizontal: 24, marginTop: 22 },
  stat: { flex: 1, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' },
  statNum: { fontSize: 24, fontWeight: '900', color: colors.ink },
  statLabel: { fontSize: 12, fontWeight: '800', color: colors.ink, opacity: 0.65, marginTop: 2 },
});
