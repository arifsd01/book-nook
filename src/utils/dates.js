const pad = (n) => String(n).padStart(2, '0');

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// '2026-03-05' -> '05.03.2026'
export const fmt = (iso) =>
  iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '';

// '05.03.2026' -> '2026-03-05' | null (boş) | undefined (hatalı)
export function parseDate(str) {
  if (!str || !str.trim()) return null;
  const m = str.trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!m) return undefined;
  const [, d, mo, y] = m;
  const dt = new Date(+y, +mo - 1, +d);
  if (dt.getMonth() !== +mo - 1 || dt.getDate() !== +d) return undefined;
  return `${y}-${pad(mo)}-${pad(d)}`;
}

// iki tarih arası gün sayısı (başlangıç günü dahil)
export function daysBetween(a, b) {
  if (!a || !b) return null;
  const A = new Date(a + 'T00:00:00');
  const B = new Date(b + 'T00:00:00');
  return Math.max(1, Math.round((B - A) / 86400000) + 1);
}
