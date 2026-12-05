import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import PlantScene from '../plants/PlantScene';
import AppText from '../ui/AppText';
import { MAX_CONTENT_WIDTH } from '../ui/AppScreen';

// Shared auth layout: nature scene on top, form sheet below.
export default function AuthLayout({ title, subtitle, sceneType = 'Tree', sceneStage = 8, sceneColor = '#228B22', children }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const sceneH = Math.min(Math.max(height * 0.32, 200), 300);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + theme.space.xl }} showsVerticalScrollIndicator={false}>
          <View style={{ height: sceneH + 32 }}>
            <PlantScene type={sceneType} stage={sceneStage} color={sceneColor} width={width} height={sceneH + 32} variant="hero" />
            <View style={[styles.brand, { top: insets.top + 12 }]}>
              <AppText variant="h3" color="#FFFFFF" style={styles.brandText}>
                GrowDollar
              </AppText>
            </View>
          </View>
          <View style={[styles.sheet, { backgroundColor: c.background, borderTopLeftRadius: theme.radius.xxl, borderTopRightRadius: theme.radius.xxl, paddingHorizontal: theme.space.lg }]}>
            <Animated.View entering={FadeInDown.duration(400)} style={{ width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' }}>
              <AppText variant="h1" accessibilityRole="header">
                {title}
              </AppText>
              {subtitle ? (
                <AppText variant="body" tone="secondary" style={{ marginTop: 6, marginBottom: theme.space.xl }}>
                  {subtitle}
                </AppText>
              ) : null}
              {children}
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  brandText: { textShadowColor: 'rgba(0,0,0,0.25)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  sheet: { flex: 1, marginTop: -32, paddingTop: 28 },
});
