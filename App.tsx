import React, { useRef, useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ExamContext } from './store/ExamContext';
import { ThemeContext } from './store/ThemeContext';
import { useExamStore } from './store/examStore';
import { useThemeStore } from './store/useTheme';
import TodayScreen from './screens/TodayScreen';
import ExamsScreen from './screens/ExamsScreen';
import ProgressScreen from './screens/ProgressScreen';
import CalendarScreen from './screens/CalendarScreen';
import SettingsScreen from './screens/SettingsScreen';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 60;

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; active: IoniconsName; inactive: IoniconsName }[] = [
  { name: 'Today',    active: 'time',           inactive: 'time-outline' },
  { name: 'Exams',    active: 'book',           inactive: 'book-outline' },
  { name: 'Progress', active: 'trending-up',    inactive: 'trending-up-outline' },
  { name: 'Calendar', active: 'calendar',       inactive: 'calendar-outline' },
  { name: 'Settings', active: 'settings',       inactive: 'settings-outline' },
];

const SCREENS = [TodayScreen, ExamsScreen, ProgressScreen, CalendarScreen, SettingsScreen];

function AppContent() {
  const store = useExamStore();
  const themeStore = useThemeStore();
  const { theme, isDark } = themeStore;
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const tabBarTotal = TAB_BAR_HEIGHT;
  const pagerHeight = SCREEN_HEIGHT - tabBarTotal;

  const goToTab = useCallback((index: number) => {
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setCurrentIndex(index);
  }, []);

  if (!store.loaded) return null;

  return (
    <ExamContext.Provider value={store}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.container, { backgroundColor: theme.bg }]}>

        {/* Pager — fills from top of screen to tab bar */}
        <View style={{ height: pagerHeight }}>
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setCurrentIndex(index);
            }}
          >
            {SCREENS.map((Screen, i) => (
              <View key={i} style={{ width: SCREEN_WIDTH, height: pagerHeight }}>
                <Screen />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Tab bar — pinned to bottom */}
        <View style={{ height: tabBarTotal, backgroundColor: theme.tabBar }}>
          <View style={[styles.tabBar, { borderTopColor: theme.tabBorder }]}>
            {TABS.map((tab, i) => (
              <TouchableOpacity key={tab.name} style={styles.tabItem} onPress={() => goToTab(i)}>
                <Ionicons
                  name={currentIndex === i ? tab.active : tab.inactive}
                  size={24}
                  color={currentIndex === i ? theme.text : theme.muted}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </View>
    </ExamContext.Provider>
  );
}

export default function App() {
  const themeStore = useThemeStore();

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={themeStore}>
        <AppContent />
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    height: TAB_BAR_HEIGHT,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
