import React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import AppText from '../ui/AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

// Inline banner for errors returned by the server.
export default function FormError({ message }) {
  const { theme } = useTheme();
  if (!message) return null;
  return (
    <Animated.View entering={FadeIn} accessibilityLiveRegion="polite" accessibilityRole="alert">
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', padding: 12, borderRadius: theme.radius.md, marginBottom: theme.space.base, backgroundColor: theme.mode === 'dark' ? 'rgba(255,138,115,0.14)' : '#F7DCD5' }}>
        <Icon name="alert" size={18} color={theme.colors.danger} />
        <AppText variant="callout" color={theme.colors.danger} style={{ marginLeft: 8, flex: 1 }}>
          {message}
        </AppText>
      </View>
    </Animated.View>
  );
}
