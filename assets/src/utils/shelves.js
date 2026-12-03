import { SHELF } from '../config/settings';

// Sayfa sayısına göre sırt kalınlığı (oransız olmasın diye min/max sınırlı)
export function spineWidth(pages) {
  const w = SHELF.baseWidth + (pages || 0) * SHELF.pxPerPage;
  return Math.round(Math.min(SHELF.maxWidth, Math.max(SHELF.minWidth, w)));
}

// Kitapları raflara dağıtır.
// Kural: her kitap, EKLENME SIRASINA göre, kendisine sığan İLK rafa gider.
// Yani üst rafta kalan boşluklara sonradan eklenen ince kitaplar yerleşir.
// Bir rafa en fazla SHELF.pagesPerShelf sayfa (ve ekran genişliği kadar kalınlık) sığar.
// Dönüş: kitaplıklar dizisi → her biri raf dizisi → her raf { books, pages, px }
export function layoutShelves(books, innerWidth) {
  const shelves = [];
  for (const b of books) {
    const w = spineWidth(b.pages) + SHELF.spineGap;
    let target = shelves.find(
      (s) =>
        s.books.length === 0 ||
        (s.pages + b.pages <= SHELF.pagesPerShelf && s.px + w <= innerWidth)
    );
    if (!target) {
      target = { books: [], pages: 0, px: 0 };
      shelves.push(target);
    }
    target.books.push(b);
    target.pages += b.pages;
    target.px += w;
  }
  const per = SHELF.shelvesPerCase;
  const total = Math.max(per, Math.ceil(shelves.length / per) * per);
  while (shelves.length < total) shelves.push({ books: [], pages: 0, px: 0 });
  const cases = [];
  for (let i = 0; i < shelves.length; i += per) cases.push(shelves.slice(i, i + per));
  return cases;
}
