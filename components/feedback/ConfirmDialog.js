import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import AppText from '../ui/AppText';
import Button from '../ui/Button';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

const DialogContext = createContext(null);

export const useConfirm = () => {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmDialogProvider');
  return ctx.confirm;
};

// Promise-based confirmation dialog:
//   const confirmed = await confirm({ title, message, confirmLabel, destructive })
// Works identically on iOS, Android and web (Alert.alert does not on web).
export function ConfirmDialogProvider({ children }) {
  const { theme } = useTheme();
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const close = useCallback((result) => {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  }, []);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setDialog(options);
      }),
    []
  );

  const value = useMemo(() => ({ confirm }), [confirm]);
  const c = theme.colors;

  return (
    <DialogContext.Provider value={value}>
      {children}
      <Modal visible={!!dialog} transparent animationType="none" onRequestClose={() => close(false)} statusBarTranslucent>
        {dialog ? (
          <Animated.View entering={FadeIn.duration(160)} style={[StyleSheet.absoluteFill, styles.backdrop, { backgroundColor: c.overlay }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => close(false)} accessibilityLabel="Dismiss dialog" />
            <Animated.View
              entering={ZoomIn.springify().damping(18)}
              accessibilityViewIsModal
              style={[styles.card, { backgroundColor: c.elevated, borderRadius: theme.radius.xl }, theme.shadow.lg]}
            >
              <View
                style={[
                  styles.iconWrap,
                  { backgroundColor: dialog.destructive ? (theme.mode === 'dark' ? 'rgba(255,138,115,0.16)' : '#F7DCD5') : c.surfaceAlt },
                ]}
              >
                <Icon name={dialog.icon || (dialog.destructive ? 'alert' : 'info')} size={24} color={dialog.destructive ? c.danger : c.accentStrong} />
              </View>
              <AppText variant="h2" align="center" accessibilityRole="header">
                {dialog.title}
              </AppText>
              {dialog.message ? (
                <AppText variant="body" tone="muted" align="center" style={{ marginTop: 8 }}>
                  {dialog.message}
                </AppText>
              ) : null}
              <View style={{ marginTop: 24, alignSelf: 'stretch' }}>
                <Button
                  title={dialog.confirmLabel || 'Confirm'}
                  variant={dialog.destructive ? 'danger' : 'primary'}
                  onPress={() => close(true)}
                />
                <Button
                  title={dialog.cancelLabel || 'Cancel'}
                  variant="text"
                  size="md"
                  onPress={() => close(false)}
                  style={{ marginTop: 6 }}
                />
              </View>
            </Animated.View>
          </Animated.View>
        ) : null}
      </Modal>
    </DialogContext.Provider>
  );
}

const styles = StyleSheet.create({
  backdrop: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, padding: 24, alignItems: 'center' },
  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
});
