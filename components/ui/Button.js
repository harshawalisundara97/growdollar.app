import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PressableScale from './PressableScale';
import AppText from './AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

// variant: primary | secondary | ghost | danger | accent | text
// size: md | lg | sm
export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  accessibilityLabel,
  accessibilityHint,
}) {
  const { theme } = useTheme();
  const c = theme.colors;
  const isDisabled = disabled || loading;
  const heights = { sm: 40, md: 48, lg: 56 };

  const palette = {
    primary: { bg: null, gradient: theme.mode === 'dark' ? ['#CFEDBF', '#B7E4A1'] : ['#2A5E40', '#10291E'], fg: c.onPrimary, border: 'transparent' },
    accent: { bg: c.accent, fg: c.onAccent, border: 'transparent' },
    secondary: { bg: c.surfaceAlt, fg: c.text, border: 'transparent' },
    ghost: { bg: 'transparent', fg: c.text, border: c.border },
    danger: { bg: c.danger, fg: theme.mode === 'dark' ? '#10291E' : '#FFFFFF', border: 'transparent' },
    text: { bg: 'transparent', fg: c.text, border: 'transparent' },
  }[variant];

  const content = (
    <View style={styles.row}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={20} color={palette.fg} /> : null}
          <AppText variant="button" color={palette.fg} style={icon || iconRight ? styles.labelWithIcon : null}>
            {title}
          </AppText>
          {iconRight ? <Icon name={iconRight} size={20} color={palette.fg} /> : null}
        </>
      )}
    </View>
  );

  const shape = {
    height: heights[size],
    borderRadius: theme.radius.pill,
    paddingHorizontal: size === 'sm' ? 16 : 24,
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
    opacity: isDisabled && !loading ? 0.45 : 1,
  };

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ busy: loading }}
      hitSlop={size === 'sm' ? 4 : undefined}
      style={[shape, variant === 'primary' && theme.shadow.md, style]}
    >
      {palette.gradient ? (
        <LinearGradient
          colors={palette.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: theme.radius.pill }]}
        />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: theme.radius.pill, backgroundColor: palette.bg, borderWidth: 1.5, borderColor: palette.border },
          ]}
        />
      )}
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  labelWithIcon: { marginHorizontal: 8 },
});
