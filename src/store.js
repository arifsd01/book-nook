import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { bookPalette } from './config/theme';
import { strings } from './config/strings';
import { todayKey } from './utils/dates';

const KEY = 'booknook:v1';
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Tutarsız veriyi düzeltir (ör. bitmiş kitabın kaldığı sayfa = sayfa sayısı)
function normalize(b) {
  const x = { ...b };
  x.pages = Math.max(1, parseInt(x.pages, 10) || 1);
  if (x.status === 'read') x.currentPage = x.pages;
  else x.currentPage = Math.max(0, Math.min(parseInt(x.currentPage, 10) || 0, x.pages));
  if (x.status === 'reading' && !x.startDate) x.startDate = todayKey();
  if (x.status !== 'read') x.endDate = null;
  if (x.status === 'later') x.startDate = null;
  return x;
}

export function StoreProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [profile, setProfile] = useState({ name: strings.defaultName, avatar: 3 });
  const [hideTabs, setHideTabs] = useState(false); // kutlama sahnelerinde alt menü gizlenir
  const nav = useRef(null); // App burayı doldurur: nav.current(+1/-1) komşu sekmeye geçer
  const [pastLog, setPastLog] = useState([]); // geçmiş güne eklenen sayfaların kaydı (yanlış girileni silmek/düzeltmek için)
  const pastRef = useRef([]);
  pastRef.current = pastLog;
  const [ready, setReady] = useState(false);
  const ref = useRef([]);
  ref.current = books;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const d = JSON.parse(raw);
          setBooks(d.books || []);
          if (d.profile) setProfile((p) => ({ ...p, ...d.profile }));
          if (Array.isArray(d.pastLog)) setPastLog(d.pastLog.filter((e) => !e.at || Date.now() - e.at < 2 * 24 * 3600 * 1000));
        }
      } catch (e) {}
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ books, profile, pastLog })).catch(() => {});
  }, [books, profile, pastLog, ready]);

  const addBook = ({ title, author, pages, status, startDate, endDate }) => {
    const b = normalize({
      id: uid(),
      title: title.trim(),
      author: (author || '').trim(),
      pages,
      status,
      color: bookPalette[ref.current.length % bookPalette.length],
      currentPage: 0,
      startDate: startDate || null,
      endDate: endDate || null,
      dayStart: {},
      createdAt: Date.now(),
    });
    setBooks((p) => [...p, b]);
    return b;
  };

  const updateBook = (id, patch) =>
    setBooks((p) =>
      p.map((b) =>
        b.id === id
          ? normalize({
              ...b,
              ...patch,
              title: (patch.title ?? b.title).trim(),
              author: (patch.author ?? b.author).trim(),
            })
          : b
      )
    );

  const deleteBook = (id) => setBooks((p) => p.filter((b) => b.id !== id));

  // Kaldığım sayfayı kaydeder; günün ilk güncellemesinde "gün başı sayfa"yı not alır.
  // Böylece "bugün kaç sayfa okudum" = şu anki sayfa − gün başı sayfa.
  const setPage = (id, page) =>
    setBooks((p) =>
      p.map((b) => {
        if (b.id !== id) return b;
        const n = Math.max(0, Math.min(b.pages, Math.round(+page || 0)));
        const k = todayKey();
        const dayStart = { ...(b.dayStart || {}) };
        if (dayStart[k] === undefined) dayStart[k] = b.currentPage || 0;
        return { ...b, currentPage: n, dayStart };
      })
    );

  const finishBook = (id) => {
    const b = ref.current.find((x) => x.id === id);
    if (!b) return null;
    const k = todayKey();
    const dayStart = { ...(b.dayStart || {}) };
    if (dayStart[k] === undefined) dayStart[k] = b.currentPage || 0;
    const updated = {
      ...b,
      status: 'read',
      currentPage: b.pages,
      endDate: k,
      startDate: b.startDate || k,
      dayStart,
    };
    setBooks((p) => p.map((x) => (x.id === id ? updated : x)));
    return updated;
  };

  // Geçmiş güne sayfa ekler: sayfa, o günden sonraki tüm günlerin başlangıcını da kaydırır.
  // Böylece okuma ilerlemesi (kaldığın sayfa) doğru kalır.
  // saf yardımcılar: bir kitaba geçmiş gün sayfası ekler / geri alır
  const applyAdd = (b, date, n) => {
    const add = Math.max(0, Math.min(b.pages - (b.currentPage || 0), Math.round(+n || 0)));
    if (!add) return { book: b, add: 0, created: false };
    const old = b.dayStart || {};
    const keys = Object.keys(old).sort();
    const nextKey = keys.find((k) => k > date);
    const startD = old[date] !== undefined ? old[date] : nextKey !== undefined ? old[nextKey] : b.currentPage || 0;
    const dayStart = {};
    keys.forEach((k) => {
      dayStart[k] = k > date ? old[k] + add : old[k];
    });
    const created = old[date] === undefined;
    if (created) dayStart[date] = startD;
    return { book: normalize({ ...b, dayStart, currentPage: (b.currentPage || 0) + add }), add, created };
  };
  const applyRemove = (b, e, othersSameDay) => {
    const old = b.dayStart || {};
    const dayStart = {};
    Object.keys(old).forEach((k) => {
      if (k === e.date && e.created && !othersSameDay) return;
      dayStart[k] = k > e.date ? old[k] - e.pages : old[k];
    });
    return { ...b, dayStart, currentPage: Math.max(0, (b.currentPage || 0) - e.pages) };
  };

  // Geçmiş güne sayfa ekler: sayfa, o günden sonraki tüm günlerin başlangıcını da kaydırır.
  const addPastPages = (id, date, n) => {
    const b = ref.current.find((x) => x.id === id);
    if (!b) return;
    const r = applyAdd(b, date, n);
    if (!r.add) return;
    setBooks((p) => p.map((x) => (x.id === id ? r.book : x)));
    setPastLog((l) => [...l, { id: uid(), bookId: id, date, pages: r.add, created: r.created, at: Date.now() }]);
  };
  const sameDayOthers = (e) => pastRef.current.some((x) => x.id !== e.id && x.bookId === e.bookId && x.date === e.date);
  const removePastPages = (logId) => {
    const e = pastRef.current.find((x) => x.id === logId);
    if (!e) return;
    setBooks((p) => p.map((x) => (x.id === e.bookId ? applyRemove(x, e, sameDayOthers(e)) : x)));
    setPastLog((l) => l.filter((x) => x.id !== logId));
  };
  const editPastPages = (logId, date, n) => {
    const e = pastRef.current.find((x) => x.id === logId);
    const b = e && ref.current.find((x) => x.id === e.bookId);
    if (!e || !b) return;
    const r = applyAdd(applyRemove(b, e, sameDayOthers(e)), date, n);
    if (!r.add) return;
    setBooks((p) => p.map((x) => (x.id === b.id ? r.book : x)));
    setPastLog((l) => l.map((x) => (x.id === logId ? { ...x, date, pages: r.add, created: r.created } : x)));
  };

  const setName = (name) => setProfile((p) => ({ ...p, name }));
  const setAvatar = (avatar) => setProfile((p) => ({ ...p, avatar }));

  return (
    <Ctx.Provider
      value={{ books, profile, ready, addBook, updateBook, deleteBook, setPage, finishBook, setName, setAvatar, addPastPages, removePastPages, editPastPages, pastLog, hideTabs, setHideTabs, nav }}
    >
      {children}
    </Ctx.Provider>
  );
}
