// ⚙️ UYGULAMA AYARLARI — menüler, raf ölçüleri, süreler burada.

export const APP_NAME = 'Book Nook';
export const SPLASH_MS = 1900; // açılış ekranı en az kaç ms görünsün

// ALT MENÜ — sırayı değiştir, sil, yeni menü ekle.
// screen: src/screens altındaki bir ekranın adı (App.js içindeki SCREENS listesinde kayıtlı)
// icon:   src/components/Icon.js içindeki bir ikon adı
// label:  src/config/strings.js içindeki bir anahtar
export const TABS = [
  { key: 'library', screen: 'Library', icon: 'shelf', label: 'tabLibrary' },
  { key: 'reading', screen: 'Reading', icon: 'reading', label: 'tabReading' },
  { key: 'profile', screen: 'Profile', icon: 'user', label: 'tabProfile' },
];

// KİTAPLIK ÖLÇÜLERİ
export const SHELF = {
  pagesPerShelf: 3000,  // bir rafa en fazla kaç sayfalık kitap sığsın
  shelvesPerCase: 3,    // bir kitaplıkta kaç raf var
  spineHeight: 98,      // tüm kitapların yüksekliği (hepsi aynı)
  spineGap: 3,          // kitaplar arası boşluk
  baseWidth: 14,        // sırt kalınlığı = baseWidth + sayfa * pxPerPage
  pxPerPage: 0.034,
  minWidth: 20,         // en ince sırt
  maxWidth: 60,         // en kalın sırt
  frame: 10,            // kitaplık çerçeve kalınlığı
  decorMinSpace: 46,    // rafta bu kadar boşluk kalırsa süs eşyası konur
};

// KİTAP DURUMLARI
export const STATUSES = [
  { key: 'reading', label: 'Şimdi okuyorum', short: 'Okuyorum', icon: 'bookmark' },
  { key: 'read', label: 'Okudum', short: 'Okudum', icon: 'heart' },
  { key: 'later', label: 'Daha sonra okuyacağım', short: 'Okuyacağım', icon: 'star' },
];

// KİTAP AÇILMA ANİMASYONU (ms)
export const BOOK_OPEN = { flyMs: 520, openMs: 750 };
