import React from 'react';
import { View } from 'react-native';
import AppText from './AppText';
import IconButton from './IconButton';
import { useTheme } from '../../context/ThemeContext';

// In-content header: optional back button, eyebrow, large title, right slot.
export default function AppHeader({ title, eyebrow, subtitle, onBack, right, style }) {
  const { theme } = useTheme();
  return (
    <View style={[{ paddingTop: theme.space.md, marginBottom: theme.space.xl }, style]}>
      {onBack ? (
        <IconButton icon="chevronLeft" onPress={onBack} accessibilityLabel="Go back" style={{ marginBottom: theme.space.base }} />
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <View style={{ flex: 1 }}>
          {eyebrow ? (
            <AppText variant="overline" tone="muted" style={{ marginBottom: 6 }}>
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="h1" accessibilityRole="header">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="body" tone="muted" style={{ marginTop: 6 }}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {right}
      </View>
    </View>
  );
}
