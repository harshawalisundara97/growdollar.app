import React from 'react';
import { View, Pressable } from 'react-native';
import AppText from './AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

export default function SectionHeader({ title, eyebrow, actionLabel, onAction, style }) {
  const { theme } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: theme.space.md }, style]}>
      <View style={{ flex: 1 }}>
        {eyebrow ? (
          <AppText variant="overline" tone="muted" style={{ marginBottom: 4 }}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="h2" accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {actionLabel ? (
        <Pressable
          onPress={onAction}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingLeft: 12 }}
        >
          <AppText variant="callout" tone="accent" style={{ fontFamily: theme.fontFamily.bodySemiBold }}>
            {actionLabel}
          </AppText>
          <Icon name="chevronRight" size={16} color={theme.colors.accentStrong} />
        </Pressable>
      ) : null}
    </View>
  );
}
