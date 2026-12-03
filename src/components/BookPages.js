import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Bunny from './Bunny';
import Icon from './Icon';
import { Button, ProgressBar } from './ui';
import { useStore } from '../store';
import { colors } from '../config/theme';
import { strings } from '../config/strings';
import { fmt } from '../utils/dates';
import { bookDays } from '../utils/stats';

// Açılan kitabın sol sayfası: Kitap Adı / Yazar / Sayfa Sayısı (sağ sayfayla aynı düzen).
// progress=true (Okuma ekranı): her şey dikey ortalanır; "45/55 sayfa"nın hemen altında ilerleme çubuğu,
// onun altında da bulunduğun yeri gösteren, el sallayan tavşan olur.
export function LeftPage({ book, progress }) {
  const pagesVal = `${book.pages} ${strings.pagesUnit}`;
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <View style={{ marginBottom: -14 }}>
        <Row label={strings.fTitle} value={book.title} lines={progress ? 3 : 4} />
        <Row label={strings.fAuthor} value={book.author || strings.noDate} lines={progress ? 1 : 2} />
        <Row label={strings.fPages} value={pagesVal} />
      </View>
    </View>
  );
}

const BODY = 36;       // yuvarlak köşeli karenin kenarı
const CORNER = 10;     // köşe yuvarlaklığı
const TIPH = 9;        // üstteki ucun yüksekliği
const TIPW = 7;        // ucun yarım genişliği
const BW = BODY;       // kutu genişliği
const BH = TIPH + BODY; // kutu yüksekliği
const CX = BW / 2;     // ucun ve tavşanın yatay ortası
const CY = TIPH + BODY / 2; // karenin dikey ortası
const PAD = CX;        // çubuk iki yandan içeride; balon hiçbir zaman sayfanın dışına taşmaz
const BAR_B = 2;      // ilerleme çubuğunun kenarlık kalınlığı
const TIPHW = 8;      // ucun yarım genişliği
const BUNNY = 28;      // tavşan boyutu

// İlerleme çubuğu + altında, bulunduğun sayfayı gösteren tavşanlı daire
export function ProgressBunny({ book }) {
  const [bw, setBw] = useState(0);
  const p = Math.max(0, Math.min(1, book.currentPage / book.pages));
  // çubuğun dolu kısmı 2px kenarlığın içinde başlar: uç tam dolgunun bittiği yeri gösterir
  const x = PAD + BAR_B + p * Math.max(0, bw - PAD * 2 - BAR_B * 2);
  const left = Math.round(x - CX);                           // tepe noktası tam bu x'te olacak şekilde yerleşir
  return (
    <View style={{ marginTop: 4 }}>
      <View onLayout={(e) => setBw(e.nativeEvent.layout.width)} style={{ paddingHorizontal: PAD }}>
        <ProgressBar value={p} color={book.color} outlined />
      </View>
      <View style={{ height: BH + 4 }}>
        {bw > 0 ? (
          <View style={{ position: 'absolute', left, top: 0, width: BW, height: BH }}>
            {/* gövde: yerel kenarlık (her yerde eşit kalınlık) */}
            <View style={{ position: 'absolute', left: 0, top: TIPH, width: BODY, height: BODY, borderRadius: CORNER, borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.bg }} />
            {/* uç: gövdenin üst çizgisindeki boşluk bg ile kapatılır, uç çizgisi yuvarlak uçlarla tam o çizginin üstüne biner → tek parça */}
            <View style={{ position: 'absolute', left: CX - TIPHW + 1, top: TIPH, width: TIPHW * 2 - 2, height: 2, backgroundColor: colors.bg }} />
            <Svg width={BW} height={TIPH + 2} overflow="visible" style={{ position: 'absolute', left: 0, top: 0 }}>
              <Path
                d={`M${CX - TIPHW} ${TIPH + 1} L${CX} 1 L${CX + TIPHW} ${TIPH + 1}`}
                fill="none"
                stroke={colors.primary}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <View style={{ position: 'absolute', left: CX - BUNNY / 2, top: CY - BUNNY / 2 }}>
              <Bunny size={BUNNY} wave />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

// Kitaplıkta açılan kitabın sağ sayfası: tarihler ve günlük ortalama
export function DetailRight({ book }) {
  const days = bookDays(book);
  const avg = days ? Math.round(book.pages / days) : null;
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <View style={{ marginBottom: -14 }}>
        <Row label={strings.dStart} value={book.startDate ? fmt(book.startDate) : strings.noDate} />
        <Row label={strings.dEnd} value={book.endDate ? fmt(book.endDate) : strings.noDate} />
        <Row label={strings.dAvg} value={avg ? `${avg} ${strings.pagesUnit}` : strings.noDate} />
      </View>
    </View>
  );
}

// 5 yıldız, yarım puanlı (0.5 adım). Yıldızın sol yarısı n-0.5, sağ yarısı n verir.
function RatingBar({ value, onChange }) {
  return (
    <View style={s.stars}>
      {[1, 2, 3, 4, 5].map((n) => {
        const full = value >= n;
        const half = !full && value >= n - 0.5;
        return (
          <View key={n} style={s.star}>
            <Icon name="star" size={24} color={colors.line} filled={false} />
            {full || half ? (
              <View style={{ position: 'absolute', left: 0, top: 0, width: full ? 24 : 12, height: 24, overflow: 'hidden' }}>
                <Icon name="star" size={24} color="#F2B94B" filled />
              </View>
            ) : null}
            <Pressable style={[s.half, { left: 0 }]} onPress={() => onChange(value === n - 0.5 ? 0 : n - 0.5)} />
            <Pressable style={[s.half, { left: 12 }]} onPress={() => onChange(value === n ? 0 : n)} />
          </View>
        );
      })}
    </View>
  );
}

// ───────────── Notlar: tek bir yazı, sayfa sayfa akar ─────────────
// Notlar TEK bir metindir. Gizli bir ölçüm kopyası metni satırlara böler; her sayfa belli sayıda satırı gösterir
// (1. sayfa puan yüzünden daha az, diğerleri daha çok). Metin uzayınca sonraki sayfaya akar, silince geri akar.
// Yazarken yalnızca bir sayfa düzenlenir (diğerleri düz metin); imleç sayfa sınırını geçince düzenleme
// yan sayfaya, klavye kapanmadan devredilir. Sayfalar bitince yeni açılım eklenir ve kitap oraya çevrilir.
const LH = 19; // satır yüksekliği (notes stiliyle aynı)
export const NotesCtx = createContext(null);
const spreadOfPage = (p) => Math.floor(p / 2) + 1; // 0. açılım "detay" sayfaları

// eski sürümlerdeki kayıtlar (notes/notes2/notePages) tek metne birleştirilir
function legacyText(book) {
  const rev = (book && book.review) || {};
  if (Array.isArray(rev.notePages)) return rev.notePages.join('');
  return (rev.notes || '') + (rev.notes2 || '');
}

export function useNotes(book) {
  const { updateBook } = useStore();
  const bookId = book ? book.id : null;
  const bookRef = useRef(book);
  bookRef.current = book;

  // yazılan metin burada anında tutulur, arkadan kaydedilir
  const [ts, setTs] = useState({ id: bookId, t: legacyText(book) });
  const text = ts.id === bookId ? ts.t : legacyText(book);
  const textRef = useRef(text);
  textRef.current = text;

  const [starts, setStarts] = useState([0, text.length]); // her sayfanın metindeki başlangıç konumu
  const startsRef = useRef(starts);
  startsRef.current = starts;
  const [dims, setDims] = useState({ w: 0, cap0: 0, capN: 0 }); // yazı genişliği ve sayfa başına satır sayısı
  const [lines, setLines] = useState([]);
  const [editing, setEditing] = useState(null); // { p, caret }
  const editingRef = useRef(null);
  editingRef.current = editing;
  const [hold, setHold] = useState(null); // devir sırasında eski sayfa kısa süre açık kalır (klavye inmesin)
  const holdTimer = useRef(null);
  const [flip, setFlip] = useState({ index: 0, n: 0 });
  const [tick, setTick] = useState(0); // çevirme bitti → yazılan kutuya odak yeniden verilir
  const caretAbs = useRef(null); // imlecin metindeki konumu
  const sel = useRef({ p: -1, start: 0 });
  const lastEvt = useRef(null); // aynı değişiklik olayı iki kez gelirse ikinci kez işlenmesin
  const [fix, setFix] = useState(null); // madde işareti eklenince imleci yeniden konumlamak için

  // başka kitap açıldı: sıfırla
  useEffect(() => {
    setStarts([0, textRef.current.length]);
    setLines([]);
    setEditing(null);
    caretAbs.current = null;
  }, [bookId]);

  // kaydet
  useEffect(() => {
    const b = bookRef.current;
    if (!b || ts.id !== b.id || ts.t === legacyText(b)) return;
    updateBook(b.id, { review: { ...(b.review || {}), notes: ts.t, notes2: '', notePages: null } });
  }, [ts]);

  // satır ölçümü geldi (ya da boyutlar değişti): sayfa başlangıçlarını hesapla
  useEffect(() => {
    if (!dims.cap0) return;
    const t = textRef.current;
    const ls = t ? lines : [];
    const total = ls.reduce((a, l) => a + l.text.length, 0);
    // ölçüm bu metne ait değilse (yazı hızlı değişti) bekle
    if (!(total === t.length || (total === t.length - 1 && /\s$/.test(t)))) return;
    const lineStart = [];
    let acc = 0;
    ls.forEach((l) => {
      lineStart.push(acc);
      acc += l.text.length;
    });
    const at = (i) => (i < ls.length ? lineStart[i] : t.length);
    const capN = dims.capN || dims.cap0;
    const st = [0];
    for (let li = dims.cap0; li < ls.length; li += capN) st.push(at(li));
    while (st.length < 2 || st.length % 2) st.push(t.length);
    if (st.length !== startsRef.current.length || st.some((v, k) => v !== startsRef.current[k])) setStarts(st);

    // imleç başka sayfaya geçtiyse düzenlemeyi oraya devret
    const ed = editingRef.current;
    if (ed && caretAbs.current != null) {
      let nPages = 0;
      st.forEach((v) => {
        if (v < t.length) nPages++;
      });
      nPages = Math.max(1, nPages);
      let q = nPages - 1;
      for (let k = 0; k < nPages - 1; k++) {
        if (caretAbs.current < st[k + 1]) {
          q = k;
          break;
        }
      }
      if (q !== ed.p) {
        setHold(ed.p);
        clearTimeout(holdTimer.current);
        const flips = spreadOfPage(q) !== spreadOfPage(ed.p);
        // sayfa çevrilecekse eski kutu çevirme bitene kadar açık kalır (klavye inmesin)
        holdTimer.current = setTimeout(() => setHold(null), flips ? 1500 : 300);
        setEditing({ p: q, caret: caretAbs.current - st[q] });
        if (flips) setFlip((f) => ({ index: spreadOfPage(q), n: f.n + 1 }));
      }
    }
  }, [lines, dims.cap0, dims.capN, dims.w]);

  const pageText = (p) => {
    const st = startsRef.current;
    const t = textRef.current;
    return t.slice(st[p] == null ? t.length : st[p], st[p + 1] == null ? t.length : st[p + 1]);
  };
  const pages = starts.map((_, p) => text.slice(starts[p], starts[p + 1] == null ? text.length : starts[p + 1]));

  const ctx = {
    pages,
    editing,
    hold,
    fix,
    // sayfanın yazı alanı ölçüldü
    report: (p, w, h) => {
      const cap = Math.max(1, Math.floor(h / LH) - 1); // son satır sayfa kenarına değmesin
      setDims((d) => {
        const n = { ...d, w: Math.round(w) };
        if (p === 0) n.cap0 = cap;
        else n.capN = cap;
        return n.w === d.w && n.cap0 === d.cap0 && n.capN === d.capN ? d : n;
      });
    },
    select: (p, start) => {
      sel.current = { p, start };
      const a = startsRef.current[p];
      if (a != null && editingRef.current && editingRef.current.p === p) caretAbs.current = a + start;
    },
    // p sayfasının metni değişti → bütün metne işle; sayfa sınırları ölçümle yeniden hesaplanır
    setText: (p, newText) => {
      const st = startsRef.current;
      const cur = textRef.current;
      const a = st[p] == null ? cur.length : st[p];
      const e = st[p + 1] == null ? cur.length : st[p + 1];
      const old = cur.slice(a, e);
      // aynı olay tekrar gelirse (iOS bazen iki kez bildirir) yok say
      const le = lastEvt.current;
      if (le && le.p === p && le.raw === newText && le.out === old) return;
      let ins = newText;
      let extra = 0;
      if (cur === '' && newText.length > 0) {
        // ilk not: başına madde işareti
        ins = '• ' + newText;
        extra = 2;
      } else if (newText.length === old.length + 1) {
        // araya tek satırbaşı girildiyse yeni satır da madde işaretiyle başlar
        let i = 0;
        while (i < old.length && old[i] === newText[i]) i++;
        if (newText[i] === '\n' && newText.slice(i + 1) === old.slice(i)) {
          ins = newText.slice(0, i) + '\n• ' + old.slice(i);
          extra = 2;
        }
      } else if (newText.length < old.length) {
        // silinince satırda yalnız "•" kaldıysa o da kalkar
        const cleaned = newText.replace(/(^|\n)•(?=\n|$)/g, '$1');
        if (cleaned !== newText) {
          extra = cleaned.length - newText.length;
          ins = cleaned;
        }
      }
      lastEvt.current = { p, raw: newText, out: ins };
      const delta = newText.length - (e - a);
      const t = cur.slice(0, a) + ins + cur.slice(e);
      const s0 = sel.current.p === p ? sel.current.start : e - a;
      const local = Math.max(0, Math.min(ins.length, s0 + delta + extra));
      caretAbs.current = a + local;
      textRef.current = t;
      const ns = st.map((v, k) => (k > p ? v + (ins.length - (e - a)) : v));
      startsRef.current = ns; // hemen güncellenir: arka arkaya gelen olaylar eski sınırlarla çalışmasın
      setStarts(ns);
      setTs({ id: bookId, t });
      if (extra) setFix((f) => ({ p, pos: local, n: f ? f.n + 1 : 1 }));
    },
    // sayfanın en başında silme: önceki sayfanın son harfi silinir (metin tek parça)
    backspaceAtStart: (p) => {
      const st = startsRef.current;
      const a = st[p];
      if (!a) return;
      const cur = textRef.current;
      const t = cur.slice(0, a - 1) + cur.slice(a);
      caretAbs.current = a - 1;
      textRef.current = t;
      const ns = st.map((v, k) => (k >= p ? v - 1 : v));
      startsRef.current = ns;
      setStarts(ns);
      setTs({ id: bookId, t });
    },
    // dokunma: dolu sayfada o sayfada yaz; boş sayfada yazının bittiği yerden devam et
    tap: (p) => {
      // hiç not yoksa yazmaya madde işaretiyle başlanır
      if (textRef.current === '') {
        textRef.current = '• ';
        startsRef.current = [0, 2];
        setStarts([0, 2]);
        setTs({ id: bookId, t: '• ' });
        lastEvt.current = null;
      }
      const st = startsRef.current;
      const t = textRef.current;
      let n = 0;
      st.forEach((v) => {
        if (v < t.length) n++;
      });
      n = Math.max(1, n);
      const target = p < n ? p : n - 1;
      const end = st[target + 1] == null ? t.length : st[target + 1];
      caretAbs.current = end;
      sel.current = { p: target, start: end - st[target] };
      setEditing({ p: target, caret: end - st[target] });
      if (spreadOfPage(target) !== spreadOfPage(p)) setFlip((f) => ({ index: spreadOfPage(target), n: f.n + 1 }));
    },
    blur: (p) => {
      // yalnız madde işareti kaldıysa not boş sayılır
      if (textRef.current === '• ') {
        textRef.current = '';
        startsRef.current = [0, 0];
        setStarts([0, 0]);
        setTs({ id: bookId, t: '' });
      }
      setEditing((e) => (e && e.p === p ? null : e));
    },
    stop: () => setEditing(null), // kitap kapanırken yazma kapanır
    focusTick: tick,
    // sayfa çevirme bitti
    settled: () => {
      setTick((t) => t + 1);
      clearTimeout(holdTimer.current);
      holdTimer.current = setTimeout(() => setHold(null), 150);
    },
  };

  // gizli ölçüm kopyası (Library'nin en üstüne yerleştirilir)
  const mirror = dims.w ? (
    <Text
      pointerEvents="none"
      onTextLayout={(e) => setLines(e.nativeEvent.lines)}
      style={[s.notes, { position: 'absolute', left: 0, top: 0, width: dims.w, opacity: 0 }]}
    >
      {text || ' '}
    </Text>
  ) : null;

  return { ctx, count: starts.length, flip, mirror };
}

// Not alanı: yazarken TextInput, yazmıyorken düz metin (kaydırma sayfa çevirir, dokunma yazmayı açar)
function NoteArea({ value, editing, caret, focusTick, fix, onChangeText, onTap, onBlur, onLayoutBox, onSelect, onBackspaceStart, placeholder, style }) {
  const [sel, setSel] = useState(null);
  const selRef = useRef({ start: 0, end: 0 });
  const inputRef = useRef(null);

  // sayfa çevirme bitince, yazılan kutu odağı kaybetmişse yeniden alır
  useEffect(() => {
    if (focusTick && editing && inputRef.current && !(inputRef.current.isFocused && inputRef.current.isFocused())) inputRef.current.focus();
  }, [focusTick]);

  // madde işareti eklenince imleç doğru yere alınır
  useEffect(() => {
    if (!fix || !editing) return;
    setSel({ start: fix.pos, end: fix.pos });
    const t = setTimeout(() => setSel(null), 60);
    return () => clearTimeout(t);
  }, [fix && fix.n]);

  useEffect(() => {
    if (editing) {
      const c = caret == null ? value.length : caret;
      setSel({ start: c, end: c });
    }
  }, [editing]);

  return (
    <View
      style={[{ flex: 1, overflow: 'hidden' }, style]}
      onLayout={(e) => onLayoutBox && onLayoutBox(e.nativeEvent.layout.width, e.nativeEvent.layout.height)}
    >
      {editing ? (
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          selection={sel || undefined}
          onSelectionChange={(e) => {
            selRef.current = e.nativeEvent.selection;
            if (sel) setSel(null);
            onSelect && onSelect(e.nativeEvent.selection.start);
          }}
          onKeyPress={(e) => {
            if (e.nativeEvent.key === 'Backspace' && selRef.current.start === 0 && selRef.current.end === 0) onBackspaceStart && onBackspaceStart();
          }}
          autoFocus
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          style={[s.notes, { flex: 1 }]}
        />
      ) : (
        <Pressable style={{ flex: 1 }} onPress={onTap}>
          <Text style={[s.notes, !value && { color: colors.inkSoft }]}>{value || placeholder || ' '}</Text>
        </Pressable>
      )}
    </View>
  );
}

// Notlar açılımının bir sayfası. p = 0 → en üstte puan ve "Notların" başlığı da vardır.
export function NotesPage({ p, book }) {
  const ctx = useContext(NotesCtx);
  const { updateBook } = useStore();
  if (!ctx) return null;
  const rev = book.review || {};
  const rating = rev.rating || 0;
  const value = ctx.pages[p] || '';
  const allEmpty = ctx.pages.every((t) => !t);
  const ed = !!(ctx.editing && ctx.editing.p === p);
  return (
    <View style={{ flex: 1, paddingTop: 22 }}>
      {p === 0 ? (
        <>
          <View style={s.ratingRow}>
            <Text style={s.rowLabel}>{strings.rateLabel}</Text>
            <Text style={s.ratingNum}>{rating ? `${rating} / 5` : '— / 5'}</Text>
          </View>
          <RatingBar value={rating} onChange={(r) => updateBook(book.id, { review: { ...(book.review || {}), rating: r } })} />
          <Text style={[s.rowLabel, { marginTop: 14 }]}>{strings.notesLabel}</Text>
        </>
      ) : null}
      <NoteArea
        value={value}
        editing={ed || ctx.hold === p}
        focusTick={ed ? ctx.focusTick : 0}
        fix={ed && ctx.fix && ctx.fix.p === p ? ctx.fix : null}
        caret={ed ? ctx.editing.caret : null}
        onChangeText={(t) => ctx.setText(p, t)}
        onTap={() => ctx.tap(p)}
        onBlur={() => ctx.blur(p)}
        onLayoutBox={(w, h) => ctx.report(p, w, h)}
        onSelect={(start) => ctx.select(p, start)}
        onBackspaceStart={() => ctx.backspaceAtStart(p)}
        placeholder={p === 0 && allEmpty ? strings.notesPlaceholder : undefined}
        style={p === 0 ? { marginTop: 2 } : null}
      />
    </View>
  );
}

function Row({ label, value, lines = 1 }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue} numberOfLines={lines}>{value}</Text>
    </View>
  );
}

// "Okuma" ekranında açılan kitabın sağ sayfası: sayfa seçici, Kaydet, hemen altında Bitirdim (hepsi ortalı)
export function ReadingRight({ book, onSave, onFinish }) {
  const [val, setVal] = useState(String(book.currentPage || 0));
  const num = Math.max(0, Math.min(book.pages, parseInt(val, 10) || 0));
  const set = (n) => setVal(String(Math.max(0, Math.min(book.pages, n))));
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Text style={[s.rowLabel, { textAlign: 'center' }]}>{strings.stoppedAt}</Text>
      <View style={s.stepper}>
        <Pressable style={[s.stepBtn, s.b10]} onPress={() => set(num - 10)}><Text style={s.tenText}>−10</Text></Pressable>
        <Pressable style={[s.stepBtn, s.b1]} onPress={() => set(num - 1)}><Text style={s.tenText}>−1</Text></Pressable>
        <TextInput
          value={val}
          onChangeText={(t) => setVal(t.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          style={s.stepInput}
          selectTextOnFocus
        />
        <Pressable style={[s.stepBtn, s.b1]} onPress={() => set(num + 1)}><Text style={s.tenText}>+1</Text></Pressable>
        <Pressable style={[s.stepBtn, s.b10]} onPress={() => set(num + 10)}><Text style={s.tenText}>+10</Text></Pressable>
      </View>
      <Button label={strings.save} tone="info" small onPress={() => onSave(num)} style={{ marginTop: 14 }} />
      <Button label={strings.finishBook} tone="mint" small onPress={onFinish} style={{ marginTop: 8 }} />
    </View>
  );
}

const s = StyleSheet.create({
  small: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  rowLabel: { fontSize: 12.5, fontWeight: '900', color: colors.ink, marginBottom: 3 },
  rowValue: { fontSize: 14.5, fontWeight: '600', color: colors.inkSoft, lineHeight: 19 },
  ratingRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  ratingNum: { fontSize: 12, fontWeight: '800', color: colors.inkSoft },
  stars: { flexDirection: 'row', gap: 2, marginTop: 6 },
  star: { width: 24, height: 24 },
  half: { position: 'absolute', top: 0, width: 12, height: 24 },
  mirror: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 },
  notes: {
    padding: 0,
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.inkSoft,
    lineHeight: 19,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 6 },
  b10: { width: 28 },
  b1: { width: 23 },
  stepBtn: { height: 40, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepInput: { flex: 1, minWidth: 0, height: 40, textAlign: 'center', fontSize: 17, fontWeight: '900', color: colors.ink, backgroundColor: colors.bg, borderRadius: 10, borderWidth: 2, borderColor: colors.line, padding: 0 },
  tenText: { fontSize: 11, fontWeight: '900', color: colors.ink },
  quickRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  quick: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.line },
  quickText: { fontSize: 12, fontWeight: '800', color: colors.ink },
});
