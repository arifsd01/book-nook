import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from './ui';
import { colors, radius } from '../config/theme';
import { strings } from '../config/strings';
import { todayKey } from '../utils/dates';

const MONTHS = strings.months;
const DOW = strings.dow;
const pad = (n) => String(n).padStart(2, '0');

// Basit takvim: güne dokununca seçer. value ve çıktı 'YYYY-AA-GG' biçimindedir.
// max: 'YYYY-AA-GG' — bu günden sonrası seçilemez (verilmezse sınır yok)
// min / max: 'YYYY-AA-GG' — bu aralığın dışındaki günler seçilemez
export default function Calendar({ title, value, min, max, onPick, onClose }) {
  const base = value ? new Date(value + 'T00:00:00') : new Date();
  const [y, setY] = useState(base.getFullYear());
  const [m, setM] = useState(base.getMonth());

  const offset = (new Date(y, m, 1).getDay() + 6) % 7; // hafta Pazartesi başlar
  const dim = new Date(y, m + 1, 0).getDate();
  const cells = Array(offset).fill(null);
  for (let d = 1; d <= dim; d++) cells.push(d);
  while (cells.length < 42) cells.push(null); // her ay 6 satır: ay değişince kart boyutu sabit kalır

  const maxD = max ? new Date(max + 'T00:00:00') : null;
  const maxFirst = maxD ? new Date(maxD.getFullYear(), maxD.getMonth(), 1) : null;
  const atMax = !!maxFirst && y === maxFirst.getFullYear() && m === maxFirst.getMonth();
  const minD = min ? new Date(min + 'T00:00:00') : null;
  const minFirst = minD ? new Date(minD.getFullYear(), minD.getMonth(), 1) : null;
  const atMin = !!minFirst && y === minFirst.getFullYear() && m === minFirst.getMonth();
  const fade = useRef(new Animated.Value(1)).current;
  const slide = useRef(new Animated.Value(0)).current;
  const go = (dm) => {
    let t = new Date(y, m + dm, 1);
    if (maxFirst && t > maxFirst) t = maxFirst; // sınırın ötesindeki aya geçilmez
    if (minFirst && t < minFirst) t = minFirst;
    const ny = t.getFullYear();
    const nm = t.getMonth();
    if (ny === y && nm === m) return;
    // ay değişimi: eski ay kayıp solar, yeni ay yönüne göre kayarak gelir
    const dir = dm > 0 ? 1 : -1;
    Animated.parallel([
      Animated.timing(fade, { toValue: 0, duration: 130, useNativeDriver: false }),
      Animated.timing(slide, { toValue: -dir * 16, duration: 130, useNativeDriver: false }),
    ]).start(() => {
      setY(ny);
      setM(nm);
      slide.setValue(dir * 16);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: false }),
        Animated.timing(slide, { toValue: 0, duration: 200, useNativeDriver: false }),
      ]).start();
    });
  };
  const iso = (d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const today = todayKey();

  return (
    <View>
      <Text style={s.title}>{title}</Text>
      <View style={s.nav}>
        <Pressable disabled={atMin} onPress={() => go(-12)} style={[s.navBtn, atMin && { opacity: 0.3 }]}><Text style={s.navText}>«</Text></Pressable>
        <Pressable disabled={atMin} onPress={() => go(-1)} style={[s.navBtn, atMin && { opacity: 0.3 }]}><Text style={s.navText}>‹</Text></Pressable>
        <Text style={s.month}>{MONTHS[m]} {y}</Text>
        <Pressable disabled={atMax} onPress={() => go(1)} style={[s.navBtn, atMax && { opacity: 0.3 }]}><Text style={s.navText}>›</Text></Pressable>
        <Pressable disabled={atMax} onPress={() => go(12)} style={[s.navBtn, atMax && { opacity: 0.3 }]}><Text style={s.navText}>»</Text></Pressable>
      </View>

      <Animated.View style={[s.grid, { opacity: fade, transform: [{ translateX: slide }] }]}>
        {DOW.map((d) => (
          <View key={d} style={s.cell}><Text style={s.dow}>{d}</Text></View>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={i} style={s.cell} />;
          const k = iso(d);
          const on = k === value;
          const off = (!!max && k > max) || (!!min && k < min); // izin verilen aralığın dışı
          return (
            <Pressable key={i} style={s.cell} disabled={off} onPress={() => onPick(k)}>
              <View style={[s.day, k === today && s.today, on && s.dayOn, off && { opacity: 0.28 }]}>
                <Text style={[s.dayText, on && { color: colors.ink }]}>{d}</Text>
              </View>
            </Pressable>
          );
        })}
      </Animated.View>

      <View style={s.actions}>
        <Button small tone="soft" label={strings.clearDate} onPress={() => onPick(null)} style={{ flex: 1 }} />
        <Button small tone="primary" label={strings.closeCal} onPress={onClose} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 18, fontWeight: '900', color: colors.ink, marginBottom: 12 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  navBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 18, fontWeight: '900', color: colors.ink, marginTop: -2 },
  month: { fontSize: 16, fontWeight: '900', color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 40, alignItems: 'center', justifyContent: 'center' },
  dow: { fontSize: 11, fontWeight: '800', color: colors.inkSoft },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: colors.primary },
  dayOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayText: { fontSize: 14, fontWeight: '800', color: colors.ink },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
