import React from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../../context/ThemeContext';
import { TAB_BAR_CLEARANCE } from '../navigation/BottomNavigation';

export const MAX_CONTENT_WIDTH = 560;

// Screen wrapper: background, safe areas, status bar, optional scroll and
// bottom clearance for the floating tab bar (`withTabBar`).
export default function AppScreen({
  children,
  scroll = true,
  withTabBar = false,
  edges = ['top'],
  padded = true,
  background,
  contentStyle,
  refreshing,
  onRefresh,
  statusBarStyle,
  scrollRef,
  ...scrollProps
}) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const paddingTop = edges.includes('top') ? insets.top : 0;
  const paddingBottom = (edges.includes('bottom') ? insets.bottom : 0) + (withTabBar ? TAB_BAR_CLEARANCE + insets.bottom : theme.space.xl);
  const horizontal = padded ? theme.space.lg : 0;

  return (
    <View style={{ flex: 1, backgroundColor: background || theme.colors.background }}>
      <StatusBar style={statusBarStyle || (theme.mode === 'dark' ? 'light' : 'dark')} />
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          {...scrollProps}
          contentInsetAdjustmentBehavior="never"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={theme.colors.accentStrong} progressViewOffset={paddingTop} />
            ) : undefined
          }
          contentContainerStyle={[{ paddingTop, paddingBottom, paddingHorizontal: horizontal, flexGrow: 1 }, contentStyle]}
        >
          {/* Phones use the full width; tablets get a centred readable column. */}
          <View style={{ width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', flexGrow: 1 }}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingTop, paddingBottom: withTabBar ? 0 : paddingBottom, paddingHorizontal: horizontal }, contentStyle]}>
          {children}
        </View>
      )}
    </View>
  );
}
