import { daysBetween, todayKey } from './dates';

export function pagesToday(book) {
  const start = book.dayStart ? book.dayStart[todayKey()] : undefined;
  if (start === undefined) return 0;
  return Math.max(0, (book.currentPage || 0) - start);
}

// Gün gün okunan sayfa: { 'YYYY-AA-GG': sayfa }
// Her kitapta bir günün sayfası = (sonraki kayıtlı günün başlangıç sayfası) − (o günün başlangıç sayfası);
// en son kayıtlı gün için "şu anki sayfa" kullanılır.
export function dailyPages(books) {
  const map = {};
  for (const b of books) {
    const ds = b.dayStart || {};
    const keys = Object.keys(ds).sort();
    keys.forEach((k, i) => {
      const end = i < keys.length - 1 ? ds[keys[i + 1]] : b.currentPage || 0;
      const n = Math.max(0, end - ds[k]);
      if (n) map[k] = (map[k] || 0) + n;
    });
  }
  return map;
}

export function bookDays(book) {
  if (!book.startDate) return null;
  if (book.status === 'read') return daysBetween(book.startDate, book.endDate);
  if (book.status === 'reading') return daysBetween(book.startDate, todayKey());
  return null;
}

export function computeStats(books) {
  const finished = books.filter((b) => b.status === 'read');
  const reading = books.filter((b) => b.status === 'reading');
  const later = books.filter((b) => b.status === 'later');
  const pagesRead =
    finished.reduce((a, b) => a + b.pages, 0) +
    reading.reduce((a, b) => a + (b.currentPage || 0), 0);
  const durations = finished.map((b) => daysBetween(b.startDate, b.endDate)).filter(Boolean);
  const avgDays = durations.length
    ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
    : null;
  return {
    total: books.length,
    totalPages: books.reduce((a, b) => a + b.pages, 0),
    finished: finished.length,
    reading: reading.length,
    later: later.length,
    pagesRead,
    today: books.reduce((a, b) => a + pagesToday(b), 0),
    avgDays,
  };
}

// Hangi gün hangi kitaptan kaç sayfa: { 'YYYY-AA-GG': [{ id, title, color, pages }] }
export function dailyByBook(books) {
  const out = {};
  for (const b of books) {
    const ds = b.dayStart || {};
    const keys = Object.keys(ds).sort();
    keys.forEach((k, i) => {
      const end = i < keys.length - 1 ? ds[keys[i + 1]] : b.currentPage || 0;
      const n = Math.max(0, end - ds[k]);
      if (n) (out[k] = out[k] || []).push({ id: b.id, title: b.title, color: b.color, pages: n });
    });
  }
  return out;
}
