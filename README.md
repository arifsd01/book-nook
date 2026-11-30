# Book Nook 📚

Okuduğun kitapları kaydettiğin, sevimli pastel bir kitaplık uygulaması. Expo (React Native) — iPhone'da **Expo Go** ile, tarayıcıda **PWA** olarak çalışır.

## Çalıştırma

```bash
cd book-nook
npm install
npx expo install --fix     # paket sürümlerini Expo Go'nun sürümüne uyarlar
npx expo start
```

- **iPhone:** terminalde çıkan QR kodu kamerayla okut → Expo Go açılır.
- **Tarayıcı / PWA:** `npx expo start --web` (yayınlamak için `npx expo export --platform web`).

> Expo Go "sürüm uyumsuz" derse `package.json` içindeki `expo` sürümünü Expo Go'nun desteklediği SDK'ya çekip `npx expo install --fix` çalıştır.

## Neyi nereden değiştiririm?

| Ne | Dosya |
|---|---|
| **Renkler** (VS Code'da hex'in yanındaki kutuya tıkla → renk tekerleği) | `src/config/theme.js` |
| Uygulama adı, **alt menüler**, raf ölçüleri, kitap kalınlığı, animasyon süreleri | `src/config/settings.js` |
| Tüm yazılar | `src/config/strings.js` |
| Yeni ikon | `src/components/Icon.js` |
| Raflarda boşluk süsleri (bitki, kupa…) | `src/components/Decor.js` |
| Açılış amblemi | `src/components/Logo.js` |

### Menü ekleme / çıkarma / sıra değiştirme
`src/config/settings.js` → `TABS` listesini düzenle. Yeni ekran için dosyayı `src/screens/` altına koyup `App.js` içindeki `SCREENS` listesine yaz.

## Kitaplık mantığı
- Her kitap eklenme sırasına göre **kendisine sığan ilk rafa** gider; üst raflarda kalan boşluklar sonradan eklenen kitaplarla dolar.
- Bir rafa en fazla `pagesPerShelf` (3000) sayfa sığar. Rafta 44 px'ten fazla boşluk kalırsa küçük bir süs eşyası konur.
- 3 raf dolunca sağa kaydırınca yeni kitaplık açılır.
- Kitap yüksekliği sabit, kalınlık = `baseWidth + sayfa × pxPerPage` (min/max sınırlı).

## Veri
Cihazda `AsyncStorage` ile saklanır (tarayıcıda localStorage). Hesap/sunucu yok.
