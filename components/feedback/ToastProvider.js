import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, AccessibilityInfo } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppText from '../ui/AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

const ToastContext = createContext(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

const ICON = { success: 'checkCircle', error: 'alert', info: 'info', water: 'droplet', sun: 'sun', care: 'sparkle' };

// Lightweight, non-blocking feedback. Replaces Alert.alert for confirmations
// (Alert is a no-op on web and interrupts the flow on mobile).
export function ToastProvider({ children }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const hide = useCallback(() => setToast(null), []);

  const show = useCallback((message, { type = 'success', title, duration = 2600 } = {}) => {
    clearTimeout(timer.current);
    const id = Date.now();
    setToast({ id, message, type, title });
    AccessibilityInfo.announceForAccessibility?.([title, message].filter(Boolean).join('. '));
    timer.current = setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), duration);
  }, []);

  const value = useMemo(() => ({ show, hide }), [show, hide]);
  const c = theme.colors;
  const accent = toast?.type === 'error' ? c.danger : toast?.type === 'water' ? c.water : toast?.type === 'sun' ? c.sunlight : c.accent;

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-start' }]}>
        {toast ? (
          <Animated.View
            key={toast.id}
            entering={FadeInUp.springify().damping(16)}
            exiting={FadeOutUp.duration(180)}
            accessibilityLiveRegion="polite"
            style={[
              styles.toast,
              {
                marginTop: insets.top + 8,
                backgroundColor: theme.mode === 'dark' ? '#1D4932' : '#10291E',
                borderRadius: theme.radius.lg,
              },
              theme.shadow.lg,
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: `${accent}33` }]}>
              <Icon name={ICON[toast.type] || 'info'} size={18} color={toast.type === 'error' ? '#FF8A73' : accent} />
            </View>
            <View style={{ flex: 1 }}>
              {toast.title ? (
                <AppText variant="title" color="#FFFFFF">
                  {toast.title}
                </AppText>
              ) : null}
              <AppText variant="callout" color="rgba(255,255,255,0.85)">
                {toast.message}
              </AppText>
            </View>
          </Animated.View>
        ) : null}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  toast: {
    marginHorizontal: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
});
