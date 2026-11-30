import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, radius, softShadow } from '../config/theme';
import { strings } from '../config/strings';
import { todayKey } from '../utils/dates';
import { dailyPages } from '../utils/stats';

const DOW = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const short = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

const CH = 160;        // grafik alanı yüksekliği
const TOP_ROOM = 56;   // mumun üstündeki alev + yazı payı
const BODY_W = 22;
const FLAME_MIN = 9;   // en küçük alev
const FLAME_MAX = 22;  // en büyük alev

function mondayOf(d) {
  return addDays(d, -((d.getDay() + 6) % 7));
}

// mode 'day'  : bir haftanın 7 günü (her mum = o gün okunan sayfa)
// mode 'week' : 8 haftalık pencere (her mum = o hafta okunan sayfa)
function build(mode, off, daily) {
  const today = todayKey();
  const curMon = mondayOf(new Date());
  const items = [];
  let title = '';
  if (mode === 'day') {
    const mon = addDays(curMon, off * 7);
    for (let i = 0; i < 7; i++) {
      const k = keyOf(addDays(mon, i));
      items.push({ k, label: DOW[i], value: daily[k] || 0, today: k === today });
    }
    title = `${short(mon)} – ${short(addDays(mon, 6))}`;
  } else {
    const COUNT = 8;
    for (let i = 0; i < COUNT; i++) {
      const mon = addDays(curMon, (off * COUNT - (COUNT - 1 - i)) * 7);
      let sum = 0;
      let hasToday = false;
      for (let j = 0; j < 7; j++) {
        const k = keyOf(addDays(mon, j));
        sum += daily[k] || 0;
        if (k === today) hasToday = true;
      }
      items.push({ k: keyOf(mon), label: `${mon.getDate()}.${pad(mon.getMonth() + 1)}`, value: sum, today: hasToday });
    }
    const first = new Date(items[0].k + 'T00:00:00');
    const last = addDays(new Date(items[COUNT - 1].k + 'T00:00:00'), 6);
    title = `${short(first)} – ${short(last)}`;
  }
  return { items, title };
}

function Flame({ size }) {
  return (
    <Svg width={size} height={size * 1.35} viewBox="0 0 12 16">
      <Path d="M6 1C9.6 5 10.4 8 10.4 10a4.4 4.4 0 0 1-8.8 0C1.6 8 2.6 6.4 6 1z" fill={colors.sun} stroke={colors.ink} strokeWidth="1.2" strokeLinejoin="round" />
    </Svg>
  );
}

// Mum çizelgesi: boyu = sayfa, alevin büyüklüğü de sayfayla (yumuşakça) büyür.
export default function ReadingChart({ books }) {
  const [mode, setMode] = useState('day');
  const [off, setOff] = useState(0);
  const daily = useMemo(() => dailyPages(books), [books]);
  const { items, title } = useMemo(() => build(mode, off, daily), [mode, off, daily]);

  const total = items.reduce((a, i) => a + i.value, 0);
  const rawMax = Math.max(...items.map((i) => i.value));
  const max = Math.max(10, Math.ceil(rawMax / 10) * 10);

  const switchMode = (m) => {
    setMode(m);
    setOff(0);
  };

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
        <Pressable onPress={() => setOff(off - 1)} style={s.navBtn}><Text style={s.navText}>‹</Text></Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.total}>{strings.chartTotal}: {total} {strings.pagesUnit}</Text>
        </View>
        <Pressable disabled={off >= 0} onPress={() => setOff(off + 1)} style={[s.navBtn, off >= 0 && { opacity: 0.3 }]}><Text style={s.navText}>›</Text></Pressable>
      </View>

      <View style={{ height: CH, flexDirection: 'row', alignItems: 'flex-end' }}>
        {items.map((it) => {
          const ratio = it.value / max;
          const h = it.value > 0 ? Math.max(8, ratio * (CH - TOP_ROOM)) : 3;
          const flame = FLAME_MIN + (FLAME_MAX - FLAME_MIN) * Math.sqrt(ratio);
          return (
            <View key={it.k} style={s.col}>
              {it.value > 0 ? <Text style={s.val} numberOfLines={1}>{it.value}</Text> : null}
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
            </View>
          );
        })}
      </View>
      <View style={s.board} />
      <View style={{ flexDirection: 'row', marginTop: 6 }}>
        {items.map((it) => (
          <View key={it.k} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[s.label, it.today && { color: colors.ink }]} numberOfLines={1}>{it.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginBottom: 16 },
  seg: { flexDirection: 'row', alignSelf: 'center', backgroundColor: colors.bg, borderRadius: radius.pill, padding: 4, marginBottom: 12 },
  segBtn: { paddingVertical: 7, paddingHorizontal: 24, borderRadius: radius.pill },
  segOn: { backgroundColor: colors.primarySoft },
  segText: { fontSize: 13, fontWeight: '800', color: colors.ink },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  navBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 20, fontWeight: '900', color: colors.ink, marginTop: -2 },
  title: { fontSize: 16, fontWeight: '900', color: colors.ink },
  total: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginTop: 2 },
  col: { flex: 1, height: CH, alignItems: 'center', justifyContent: 'flex-end' },
  val: { width: 44, textAlign: 'center', fontSize: 11, fontWeight: '900', color: colors.ink, marginBottom: 2 },
  wick: { width: 2, height: 4, backgroundColor: colors.ink, opacity: 0.55 },
  board: { height: 6, borderRadius: 3, backgroundColor: colors.shelfBoard },
  label: { width: 36, textAlign: 'center', fontSize: 10.5, fontWeight: '800', color: colors.inkSoft },
});
