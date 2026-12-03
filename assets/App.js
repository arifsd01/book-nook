import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, View, useWindowDimensions } from 'react-native';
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
  const { width: sw } = useWindowDimensions();
  const [splashDone, setSplashDone] = useState(false);
  const [tab, setTab] = useState(TABS[0].key);
  const pager = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    preloadAvatars();
  }, []);

  // alt menüye basınca ekran kayarak açılır; parmakla kaydırınca da menü değişir
  const go = (key) => {
    const i = TABS.findIndex((t) => t.key === key);
    setTab(key);
    if (pager.current) pager.current.scrollTo({ x: i * sw, animated: true });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      {ready ? (
        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          style={{ flex: 1 }}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: false,
            listener: (e) => {
              // parmak ortaya gelince menü yazısı da değişsin
              const i = Math.round(e.nativeEvent.contentOffset.x / sw);
              const key = TABS[i] ? TABS[i].key : null;
              if (key && key !== tab) setTab(key);
            },
          })}
        >
          {TABS.map((t) => {
            const Screen = SCREENS[t.screen];
            return (
              <View key={t.key} style={{ width: sw, flex: 1 }}>
                <Screen />
              </View>
            );
          })}
        </ScrollView>
      ) : null}
      <TabBar onChange={go} scrollX={scrollX} width={sw} />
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
