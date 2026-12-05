import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import AppText from '../ui/AppText';
import Icon from '../icons/Icon';
import PressableScale from '../ui/PressableScale';
import { useTheme } from '../../context/ThemeContext';

const BAR_HEIGHT = 64;
const BAR_MARGIN = 12;
// Space content must leave at the bottom so it isn't hidden by the bar
// (safe-area inset is added separately by AppScreen).
export const TAB_BAR_CLEARANCE = BAR_HEIGHT + BAR_MARGIN + 16;

export const TAB_META = {
  Home: { label: 'Garden', icon: 'garden' },
  Impact: { label: 'Impact', icon: 'globe' },
  Scan: { label: 'Scan', icon: 'scan', center: true },
  Profile: { label: 'Profile', icon: 'user' },
};

const tapFeedback = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

function TabItem({ route, focused, onPress, onLongPress, theme }) {
  const meta = TAB_META[route.name] || { label: route.name, icon: 'leaf' };
  const c = theme.colors;
  const pillStyle = useAnimatedStyle(() => ({
    opacity: withSpring(focused ? 1 : 0, { damping: 20, stiffness: 220 }),
    transform: [{ scale: withSpring(focused ? 1 : 0.6, { damping: 16, stiffness: 220 }) }],
  }));
  const activeFg = theme.mode === 'dark' ? c.onAccent : '#FFFFFF';
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={meta.label}
      style={styles.item}
    >
      <View style={styles.itemInner}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: 22, backgroundColor: theme.mode === 'dark' ? c.accent : '#1D4932' },
            pillStyle,
          ]}
        />
        <View style={styles.front}>
          <Icon name={meta.icon} size={21} color={focused ? activeFg : c.textMuted} />
          {focused ? (
            <AppText variant="caption" color={activeFg} style={{ marginLeft: 6, fontFamily: theme.fontFamily.bodySemiBold }} numberOfLines={1}>
              {meta.label}
            </AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

// Floating, safe-area-aware tab bar with a raised Scan action in the middle.
export default function BottomNavigation({ state, navigation }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const c = theme.colors;

  const go = (route, index) => {
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (state.index !== index && !event.defaultPrevented) {
      tapFeedback();
      navigation.navigate(route.name);
    }
  };

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 8) + 4 }]}>
      <View
        style={[
          styles.bar,
          { backgroundColor: c.tabBar, borderColor: c.border, borderRadius: theme.radius.xxl },
          theme.shadow.lg,
        ]}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_META[route.name] || {};
          if (meta.center) {
            return (
              <View key={route.key} style={styles.centerSlot}>
                <PressableScale
                  onPress={() => go(route, index)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel="AI plant scan"
                  scaleTo={0.9}
                  style={[styles.centerButton, { borderColor: focused ? (theme.mode === 'dark' ? c.accent : '#1D4932') : c.tabBar }, theme.shadow.md]}
                >
                  <LinearGradient colors={['#CFEDBF', '#9ED487']} style={[StyleSheet.absoluteFill, { borderRadius: 30 }]} />
                  <View style={styles.front}>
                    <Icon name="scan" size={26} color="#10291E" />
                  </View>
                </PressableScale>
              </View>
            );
          }
          return (
            <TabItem
              key={route.key}
              route={route}
              focused={focused}
              theme={theme}
              onPress={() => go(route, index)}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: BAR_MARGIN },
  bar: {
    height: BAR_HEIGHT,
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderWidth: 1,
  },
  item: { flex: 1, height: BAR_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  itemInner: {
    height: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSlot: { width: 72, alignItems: 'center', justifyContent: 'center' },
  centerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginTop: -26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  front: { flexDirection: 'row', alignItems: 'center', zIndex: 1 },
});
