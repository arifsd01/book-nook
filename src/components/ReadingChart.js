import React, { useMemo, useRef, useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, radius, softShadow } from '../config/theme';
import { strings } from '../config/strings';
import { todayKey } from '../utils/dates';
import { dailyByBook, dailyPages } from '../utils/stats';

const DOW = strings.dow;
const MONTHS = strings.months;
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const short = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

const CH = 118;        // grafik alanı yüksekliği
const TOP_ROOM = 42;   // mumun üstündeki alev + yazı payı
const BODY_W = 17;
const FLAME_MIN = 7;   // en küçük alev
const FLAME_MAX = 16;  // en büyük alev

function mondayOf(d) {
  return addDays(d, -((d.getDay() + 6) % 7));
}

// mode 'day'  : bir haftanın 7 günü (her mum = o gün okunan sayfa)
// mode 'week' : 8 haftalık pencere (her mum = o hafta okunan sayfa)
// Her mumun "keys" listesi, hangi günlerden oluştuğunu tutar (dökümü bulmak için).
function build(mode, off, daily) {
  const today = todayKey();
  const curMon = mondayOf(new Date());
  const items = [];
  let title = '';
  if (mode === 'day') {
    const mon = addDays(curMon, off * 7);
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i);
      const k = keyOf(d);
      items.push({
        k,
        label: DOW[i],
        title: `${d.getDate()} ${MONTHS[d.getMonth()]} ${DOW[i]}`,
        value: daily[k] || 0,
        today: k === today,
        keys: [k],
      });
    }
    title = `${short(mon)} – ${short(addDays(mon, 6))}`;
  } else {
    // ay görünümü: ayın her haftası bir mum (haftalar ay sınırlarında kesilir: 1-6, 7-13, ... 28-31)
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() + off, 1);
    const y = first.getFullYear();
    const mo = first.getMonth();
    const n = new Date(y, mo + 1, 0).getDate();
    let d = 1;
    while (d <= n) {
      const dow = (new Date(y, mo, d).getDay() + 6) % 7;
      const end = Math.min(n, d + (6 - dow));
      const keys = [];
      let sum = 0;
      let hasToday = false;
      for (let x = d; x <= end; x++) {
        const k = keyOf(new Date(y, mo, x));
        keys.push(k);
        sum += daily[k] || 0;
        if (k === today) hasToday = true;
      }
      items.push({
        k: keys[0],
        label: d === end ? `${d}` : `${d}-${end}`,
        title: `${d} ${MONTHS[mo]} – ${end} ${MONTHS[mo]}`,
        value: sum,
        today: hasToday,
        keys,
      });
      d = end + 1;
    }
    title = y === now.getFullYear() ? MONTHS[mo] : `${MONTHS[mo]} ${y}`;
  }
  return { items, title };
}

// Seçilen mumun günlerini toplar: hangi kitaptan kaç sayfa
function breakdown(keys, byBook) {
  const m = {};
  keys.forEach((k) =>
    (byBook[k] || []).forEach((e) => {
      if (!m[e.id]) m[e.id] = { ...e, pages: 0 };
      m[e.id].pages += e.pages;
    })
  );
  return Object.values(m).sort((a, b) => b.pages - a.pages);
}

function Flame({ size }) {
  return (
    <Svg width={size} height={size * 1.35} viewBox="0 0 12 16">
      <Path d="M6 1C9.6 5 10.4 8 10.4 10a4.4 4.4 0 0 1-8.8 0C1.6 8 2.6 6.4 6 1z" fill={colors.sun} stroke={colors.ink} strokeWidth="1.2" strokeLinejoin="round" />
    </Svg>
  );
}

// Mum çizelgesi: boyu = sayfa, alevin büyüklüğü de sayfayla (yumuşakça) büyür.
// Bir muma basınca o gün/hafta için kitap kitap sayfa dökümü açılır.
export default function ReadingChart({ books, onCollapse }) {
  const detailH = useRef(0);
  const [mode, setMode] = useState('day');
  const [off, setOff] = useState(0);
  const [sel, setSel] = useState(null);
  const daily = useMemo(() => dailyPages(books), [books]);
  const byBook = useMemo(() => dailyByBook(books), [books]);
  const { items, title } = useMemo(() => build(mode, off, daily), [mode, off, daily]);

  const total = items.reduce((a, i) => a + i.value, 0);
  // günlük ortalama (yalnızca gün grafiğinde): bu haftaysa bugüne kadarki günler, geçmiş haftaysa 7 gün
  // ortalama: bu dönemde bugüne kadar geçen gün (gün görünümü) ya da başlamış hafta (ay görünümü) sayısına bölünür
  const started = Math.max(1, items.filter((i) => i.k <= todayKey()).length);
  // hafta görünümünde: ortalama = toplam ÷ (gün sayısı ÷ 7). Bu ayda bugüne kadar geçen günler, geçmiş aylarda ayın tüm günleri sayılır.
  const dayList = items.reduce((a, i) => a.concat(i.keys), []);
  const daysCounted = mode === 'day' ? (off === 0 ? started : 7) : off === 0 ? dayList.filter((k) => k <= todayKey()).length : dayList.length;
  const avg = mode === 'day' ? Math.round(total / daysCounted) : Math.round(total / Math.max(1, daysCounted / 7));
  const rawMax = Math.max(...items.map((i) => i.value));
  const max = Math.max(10, Math.ceil(rawMax / 10) * 10);

  const pick = (next) => {
    // detay kutusu kapanırken üstteki ekran kaymasın diye ana ekrana yüksekliği bildirilir
    // detay kapanırken ya da başka mumun (daha kısa olabilecek) detayına geçilirken ekran kaymasın
    if (sel !== null && onCollapse) onCollapse(detailH.current);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); // detay kutusu aşağı doğru uzasın
    setSel(next);
  };
  const switchMode = (m) => {
    setMode(m);
    setOff(0);
    pick(null);
  };
  const move = (dOff) => {
    setOff(off + dOff);
    pick(null);
  };

  const picked = sel !== null ? items[sel] : null;
  const rows = picked ? breakdown(picked.keys, byBook) : [];
  const pickedTotal = rows.reduce((a, r) => a + r.pages, 0);

  return (
    <View style={[s.card, softShadow]}>
      <View style={s.seg}>
        {[['day', strings.chartDay], ['week', strings.chartWeek]].map(([k, label]) => (
          <Pressable key={k} onPress={() => switchMode(k)} style={[s.segBtn, mode === k && s.segOn]}>
            <Text style={s.segText}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.nav}>
        <Pressable onPress={() => move(-1)} style={s.navBtn}><Text style={s.navText}>‹</Text></Pressable>
        <Text style={s.title}>{title}</Text>
        <Pressable disabled={off >= 0} onPress={() => move(1)} style={[s.navBtn, off >= 0 && { opacity: 0.3 }]}><Text style={s.navText}>›</Text></Pressable>
      </View>

      <View style={{ height: CH, flexDirection: 'row', alignItems: 'flex-end' }}>
        {items.map((it, idx) => {
          const ratio = it.value / max;
          const h = it.value > 0 ? Math.max(8, ratio * (CH - TOP_ROOM)) : 12;
          const flame = FLAME_MIN + (FLAME_MAX - FLAME_MIN) * Math.sqrt(ratio);
          const on = sel === idx;
          return (
            <Pressable key={it.k} onPress={() => pick(on ? null : idx)} style={[s.col, on && s.colOn]}>
              <Text style={[s.val, it.value === 0 && { color: colors.inkSoft }]} numberOfLines={1}>{it.value}</Text>
              {it.value > 0 ? <Flame size={flame} /> : null}
              {it.value > 0 ? <View style={s.wick} /> : null}
              <View
                style={{
                  width: BODY_W,
                  height: h,
                  borderTopLeftRadius: 9,
                  borderTopRightRadius: 9,
                  borderBottomLeftRadius: 3,
                  borderBottomRightRadius: 3,
                  backgroundColor: it.value > 0 ? (it.today ? colors.lavender : colors.primary) : colors.line,
                }}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={s.board} />
      <View style={{ flexDirection: 'row', marginTop: 6 }}>
        {items.map((it, idx) => (
          <View key={it.k} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[s.label, (it.today || sel === idx) && { color: colors.ink }]} numberOfLines={1}>{it.label}</Text>
          </View>
        ))}
      </View>

      <View style={s.sumRow}>
        <Text style={s.total}>
          {mode === 'day' ? (off === 0 ? strings.chartTotalWeek : strings.chartTotalWeekPast) : off === 0 ? strings.chartTotalMonth : strings.chartTotalMonthPast}: {total} {strings.pagesUnit}
        </Text>
        <Text style={s.total}>{mode === 'day' ? strings.chartAvg : strings.chartAvgWeekly}: {avg} {strings.pagesUnit}</Text>
      </View>

      {picked ? (
        <View style={s.detail} onLayout={(e) => (detailH.current = e.nativeEvent.layout.height + 16)}>
          <Text style={s.detailTitle}>{picked.title}</Text>
          {rows.length === 0 ? (
            <Text style={s.detailEmpty}>{strings.chartNone}</Text>
          ) : (
            rows.map((r) => (
              <View key={r.id} style={s.detailRow}>
                <View style={[s.dot, { backgroundColor: r.color }]} />
                <Text style={s.detailBook} numberOfLines={1}>{r.title}</Text>
                <Text style={s.detailPages}>{r.pages} {strings.pagesUnit}</Text>
              </View>
            ))
          )}
          {rows.length > 1 ? (
            <Text style={s.detailSum}>{strings.chartTotal}: {pickedTotal} {strings.pagesUnit}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginBottom: 16 },
  seg: { flexDirection: 'row', alignSelf: 'center', backgroundColor: colors.bg, borderRadius: radius.pill, padding: 4, marginBottom: 12 },
  segBtn: { paddingVertical: 7, paddingHorizontal: 24, borderRadius: radius.pill },
  segOn: { backgroundColor: colors.primarySoft },
  segText: { fontSize: 13, fontWeight: '800', color: colors.ink },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  navBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 20, fontWeight: '900', color: colors.ink, marginTop: -2 },
  title: { fontSize: 16, fontWeight: '900', color: colors.ink },
  sumRow: { alignItems: 'center', gap: 2, marginTop: 10 },
  total: { fontSize: 12.5, fontWeight: '800', color: colors.inkSoft },
  col: { flex: 1, height: CH, alignItems: 'center', justifyContent: 'flex-end', borderRadius: 10 },
  colOn: { backgroundColor: colors.bg },
  val: { width: 44, textAlign: 'center', fontSize: 11, fontWeight: '900', color: colors.ink, marginBottom: 2 },
  wick: { width: 2, height: 4, backgroundColor: colors.ink, opacity: 0.55 },
  board: { height: 6, borderRadius: 3, backgroundColor: colors.shelfBoard },
  label: { width: 40, textAlign: 'center', fontSize: 10.5, fontWeight: '800', color: colors.inkSoft },
  detail: { marginTop: 14, backgroundColor: colors.bg, borderRadius: radius.md, padding: 12 },
  detailTitle: { fontSize: 13, fontWeight: '900', color: colors.ink, marginBottom: 8 },
  detailEmpty: { fontSize: 13, fontWeight: '700', color: colors.inkSoft },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  detailBook: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.ink },
  detailPages: { fontSize: 13, fontWeight: '900', color: colors.ink },
  detailSum: { fontSize: 12, fontWeight: '800', color: colors.inkSoft, marginTop: 8, textAlign: 'right' },
});
