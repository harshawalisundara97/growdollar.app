import React from 'react';
import { View } from 'react-native';
import AppText from './AppText';
import Button from './Button';
import { useTheme } from '../../context/ThemeContext';

// Illustrated empty / error state. Pass any illustration node.
export default function EmptyState({ illustration, title, message, actionLabel, onAction, actionIcon, secondaryLabel, onSecondary, style }) {
  const { theme } = useTheme();
  return (
    <View style={[{ alignItems: 'center', paddingHorizontal: theme.space.xl, paddingVertical: theme.space.xxl }, style]}>
      {illustration ? <View style={{ marginBottom: theme.space.lg }}>{illustration}</View> : null}
      <AppText variant="h2" align="center" accessibilityRole="header">
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" tone="muted" align="center" style={{ marginTop: theme.space.sm, maxWidth: 320 }}>
          {message}
        </AppText>
      ) : null}
      {actionLabel ? (
        <Button title={actionLabel} icon={actionIcon} onPress={onAction} fullWidth={false} style={{ marginTop: theme.space.xl }} />
      ) : null}
      {secondaryLabel ? (
        <Button title={secondaryLabel} variant="ghost" size="md" onPress={onSecondary} fullWidth={false} style={{ marginTop: theme.space.md }} />
      ) : null}
    </View>
  );
}
