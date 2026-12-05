import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import PurchaseScreen from './screens/PurchaseScreen';
import PlantDetailScreen from './screens/PlantDetailScreen';
import MyPlantsScreen from './screens/MyPlantsScreen';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import AppTabs from './navigation/AppTabs';
import { PlantProvider } from './context/PlantContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './components/feedback/ToastProvider';
import { ConfirmDialogProvider } from './components/feedback/ConfirmDialog';
import { fontAssets } from './theme/fonts';
import { palette } from './theme/tokens';

const Stack = createNativeStackNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="SignUp" component={SignUpScreen} options={{ animation: 'slide_from_right' }} />
  </Stack.Navigator>
);

// Screens draw their own immersive headers, so native headers are hidden.
const AppStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="MainTabs" component={AppTabs} />
    <Stack.Screen name="Purchase" component={PurchaseScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="PlantDetail" component={PlantDetailScreen} options={{ animation: 'fade_from_bottom' }} />
    <Stack.Screen name="MyPlants" component={MyPlantsScreen} />
  </Stack.Navigator>
);

const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { theme } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.accentStrong} accessibilityLabel="Loading" />
      </View>
    );
  }

  return isAuthenticated ? <AppStack /> : <AuthStack />;
};

const ThemedNavigationContainer = ({ children }) => {
  const { mode, theme } = useTheme();
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.accentStrong,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };
  return <NavigationContainer theme={navTheme}>{children}</NavigationContainer>;
};

export default function App() {
  // Fonts load before the UI renders; if loading fails we continue with
  // system fonts rather than blocking the app.
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  if (!fontsLoaded && !fontError) {
    return <View style={[styles.loadingContainer, { backgroundColor: palette.forest900 }]} />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <PlantProvider>
            <ToastProvider>
              <ConfirmDialogProvider>
                <ThemedNavigationContainer>
                  <RootNavigator />
                </ThemedNavigationContainer>
              </ConfirmDialogProvider>
            </ToastProvider>
          </PlantProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
