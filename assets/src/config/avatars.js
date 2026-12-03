import { Image } from 'react-native';

// 🐱 Profil resimleri (assets/avatars içindeki 10 görsel). Sırayı değiştirebilir, yeni resim ekleyebilirsin.
// Not: React Native'de require içine yazı değişkeni konamaz, her resim tek tek yazılır.
export const AVATARS = [
  require('../../assets/avatars/a1.png'),  // kedi
  require('../../assets/avatars/a2.png'),  // köpek
  require('../../assets/avatars/a3.png'),  // ayı
  require('../../assets/avatars/a4.png'),  // tavşan
  require('../../assets/avatars/a5.png'),  // tilki
  require('../../assets/avatars/a6.png'),  // çocuk
  require('../../assets/avatars/a7.png'),  // kız
  require('../../assets/avatars/a8.png'),  // kurbağa
  require('../../assets/avatars/a9.png'),  // baykuş
  require('../../assets/avatars/a10.png'), // ay
];
export const DEFAULT_AVATAR = 3; // tavşan

// Resimleri uygulama açılırken belleğe alır; seçici açılınca anında görünür.
export function preloadAvatars() {
  AVATARS.forEach((src) => {
    try {
      const a = Image.resolveAssetSource(src);
      if (a && a.uri) Image.prefetch(a.uri).catch(() => {});
    } catch (e) {}
  });
}
