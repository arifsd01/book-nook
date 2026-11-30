import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from './src/store';
import Splash from './src/components/Splash';
import TabBar from './src/components/TabBar';
import Library from './src/screens/Library';
import Reading from './src/screens/Reading';
import Profile from './src/screens/Profile';
import { colors } from './src/config/theme';
import { TABS } from './src/config/settings';
import { preloadAvatars } from './src/config/avatars';

// Yeni ekran eklemek: dosyayı src/screens'e koy, buraya kaydet,
// sonra src/config/settings.js içindeki TABS listesine bir satır ekle.
const SCREENS = { Library, Reading, Profile };

function Root() {
  const { ready } = useStore();
  const [splashDone, setSplashDone] = useState(false);
  const [tab, setTab] = useState(TABS[0].key);

  useEffect(() => {
    preloadAvatars();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      {ready
        ? TABS.map((t) => {
            const Screen = SCREENS[t.screen];
            return (
              <View key={t.key} style={{ flex: 1, display: t.key === tab ? 'flex' : 'none' }}>
                <Screen />
              </View>
            );
          })
        : null}
      <TabBar active={tab} onChange={setTab} />
      {!splashDone ? <Splash ready={ready} onDone={() => setSplashDone(true)} /> : null}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
