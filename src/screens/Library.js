import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import Bookcase from '../components/Bookcase';
import BookOpen from '../components/BookOpen';
import BookForm from '../components/BookForm';
import DeleteScene from '../components/DeleteScene';
import FinishScene from '../components/FinishScene';
import { DetailRight, LeftPage, NotesCtx, NotesPage, useNotes } from '../components/BookPages';
import { RoundButton } from '../components/ui';
import { colors, fontSize } from '../config/theme';
import { strings } from '../config/strings';

export default function Library() {
  const { books, addBook, updateBook, deleteBook, nav } = useStore();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState(null);       // { id, origin }
  const [editing, setEditing] = useState(null);
  const [delReq, setDelReq] = useState(null); // açık kitabı kapattırma isteği
  const [trash, setTrash] = useState(null);   // çöp kutusu sahnesindeki kitap
  const [hideBook, setHideBook] = useState(false);
  const [added, setAdded] = useState(null);   // yeni eklenen kitap sahnesi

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
  const notes = useNotes(selected);
  // açılımlar: 1) bilgi sayfaları  2...) puan + notlar (yazı uzadıkça yeni açılım eklenir)
  const spreads = selected
    ? [{ left: <LeftPage book={selected} />, right: <DetailRight book={selected} /> }].concat(
        Array.from({ length: notes.count / 2 }, (_, k) => ({
          left: <NotesPage key={`n${2 * k}`} p={2 * k} book={selected} />,
          right: <NotesPage key={`n${2 * k + 1}`} p={2 * k + 1} book={selected} />,
        }))
      )
    : null;

  return (
    <View style={{ flex: 1 }}>
      {notes.mirror}
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <Text style={s.title}>{strings.libraryTitle}</Text>
          <RoundButton icon="plus" size={48} onPress={() => setAdding(true)} />
        </View>

        <Bookcase
          books={books}
          onEdge={(d) => nav.current && nav.current(d)}
          onBookPress={(b, origin) => {
            setSel({ id: b.id, origin });
          }}
        />
      </ScrollView>

      {selected ? (
        <NotesCtx.Provider value={notes.ctx}>
        <BookOpen
          key={selected.id}
          book={selected}
          origin={sel.origin}
          onClosed={() => setSel(null)}
          closeRequest={delReq}
          hideBook={hideBook}
          onGear={() => setEditing(selected)}
          spreads={spreads}
          flipTo={notes.flip}
          onFlipSettled={notes.ctx.settled}
          onCloseStart={notes.ctx.stop}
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
        </NotesCtx.Provider>
      ) : null}

      <BookForm
        visible={adding}
        onClose={() => setAdding(false)}
        onSave={(d) => {
          // form kapanırken aynı anda kutlama sahnesi açılır → arada kitaplık görünmez
          const b = addBook(d);
          setAdding(false);
          setAdded(b);
        }}
      />
      {added ? (
        <FinishScene
          inline
          delay={160}
          book={added}
          title={strings.addedTitle}
          text={strings.addedText}
          btn={strings.addedBtn}
          meta={null}
          onDone={() => setAdded(null)}
        />
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  leftStrip: { position: 'absolute', left: -6, top: 0, bottom: 0, width: 20, zIndex: 10 },
  grip: { position: 'absolute', left: 3, top: '50%', marginTop: -22, width: 5, height: 44, borderRadius: 3, backgroundColor: colors.line },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 18 },
  title: { fontSize: fontSize.title, fontWeight: '900', color: colors.ink },
});
