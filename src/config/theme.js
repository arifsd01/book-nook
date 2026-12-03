// 🎨 TÜM RENKLER VE ÖLÇÜLER BURADA.
// VS Code'da aşağıdaki hex kodlarının yanında küçük renkli kutu görünür.
// Kutuya tıkla → renk tekerleği açılır, rengi seç, kod kendiliğinden değişir.

export const colors = {
  // Açılış ekranı (tek renk)
  splash: '#F6B8C6',
  splashInk: '#FFF4E8',

  // Genel
  bg: '#FFF5EA',        // sayfa zemini (krem)
  surface: '#FFFFFF',   // kartlar
  paper: '#FFFBF4',     // açılan kitabın sayfaları
  ink: '#4B3F5C',       // ana yazı
  inkSoft: '#8E8299',   // ikincil yazı
  line: '#F0E2D2',      // ince çizgiler

  // Vurgu renkleri
  primary: '#F29BB1',      // gül
  primarySoft: '#FFDDE6',
  mint: '#B8E3D3',
  lavender: '#CFC6F5',
  sky: '#BFE0F5',
  sun: '#FFE0A3',
  danger: '#E57A8A',

  // Anlam renkleri: uygulamanın her yerinde aynı anlam = aynı renk
  actionYes: '#A3DBAE',   // onay / bitti (yeşil)
  actionNo: '#F2B3B3',    // vazgeç / sil (kırmızı)
  actionInfo: '#A9CCF0',  // kaydet / düzelt / okunan sayfa (mavi)
  actionWarn: '#F7C99A',  // dikkat: geri alma işlemleri (turuncu)

  // Kitaplık
  caseFrame: '#E9C7A5',  // dış çerçeve
  caseBack: '#FCEBDA',   // raf arka zemini
  shelfBoard: '#D8AC84', // raf tahtası
  woodFrame: '#E8B170',  // kitaplık dış çerçevesi (bal rengi ahşap)
  woodBack: '#D8A46E',   // kitaplık arka paneli (kitaplar bu zeminde net durur)
  woodShelf: '#EDC18B',  // raf tahtası

  overlay: 'rgba(75,63,92,0.45)',
  scrim: 'rgba(75,63,92,0.38)', // açılır kartların arkasındaki perde
};

// Kitap renkleri. Yeni kitap eklendikçe sırayla dağıtılır.
// Aynı renk hem kitaplıkta hem "Okuma" ekranında kullanılır.
export const bookPalette = [
  '#F8B4C4', // gül
  '#B9E4D4', // nane
  '#CFC6F5', // lavanta
  '#FFE0A3', // bal
  '#BFE0F5', // gökyüzü
  '#FFC9A8', // şeftali
  '#D9EDA9', // fıstık
  '#EBC2EE', // orkide
  '#A9E0E0', // turkuaz
  '#F6D5E8', // pembe sakız
];

export const radius = { sm: 10, md: 18, lg: 26, xl: 34, pill: 999 };
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const fontSize = { title: 34, h2: 22, body: 16, small: 13, tiny: 11 };

export const softShadow = {
  shadowColor: '#7A5C4B',
  shadowOpacity: 0.16,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 5,
};
