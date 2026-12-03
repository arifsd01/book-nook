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
        }
      } catch (e) {}
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ books, profile })).catch(() => {});
  }, [books, profile, ready]);

  const addBook = ({ title, author, pages, status }) => {
    const b = normalize({
      id: uid(),
      title: title.trim(),
      author: (author || '').trim(),
      pages,
      status,
      color: bookPalette[ref.current.length % bookPalette.length],
      currentPage: 0,
      startDate: null,
      endDate: null,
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
  const addPastPages = (id, date, n) =>
    setBooks((p) =>
      p.map((b) => {
        if (b.id !== id) return b;
        const add = Math.max(0, Math.min(b.pages - (b.currentPage || 0), Math.round(+n || 0)));
        if (!add) return b;
        const old = b.dayStart || {};
        const keys = Object.keys(old).sort();
        const nextKey = keys.find((k) => k > date);
        const startD =
          old[date] !== undefined ? old[date] : nextKey !== undefined ? old[nextKey] : b.currentPage || 0;
        const dayStart = {};
        keys.forEach((k) => {
          dayStart[k] = k > date ? old[k] + add : old[k];
        });
        if (old[date] === undefined) dayStart[date] = startD;
        return normalize({ ...b, dayStart, currentPage: (b.currentPage || 0) + add });
      })
    );

  const setName = (name) => setProfile((p) => ({ ...p, name }));
  const setAvatar = (avatar) => setProfile((p) => ({ ...p, avatar }));

  return (
    <Ctx.Provider
      value={{ books, profile, ready, addBook, updateBook, deleteBook, setPage, finishBook, setName, setAvatar, addPastPages }}
    >
      {children}
    </Ctx.Provider>
  );
}
