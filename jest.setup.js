/* global jest */
// Test environment setup. Native modules are mocked; no network is used.
// config/supabase is mapped to config/supabase.example.js (unconfigured), so
// the contexts run in their offline/local mode during tests.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  // Layout animations are visual only; provide chainable no-op builders.
  const builder = () => {
    const b = {};
    ['duration', 'delay', 'springify', 'damping', 'stiffness', 'easing', 'withInitialValues', 'withCallback'].forEach((k) => {
      b[k] = () => b;
    });
    return b;
  };
  ['FadeIn', 'FadeOut', 'FadeInUp', 'FadeOutUp', 'FadeInDown', 'FadeOutDown', 'ZoomIn', 'ZoomOut'].forEach((k) => {
    Reanimated[k] = builder();
  });
  return Reanimated;
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('react-native-maps', () => {
  const React = require('react');
  const { View } = require('react-native');
  const MapView = (props) => React.createElement(View, props);
  const Marker = (props) => React.createElement(View, props);
  return { __esModule: true, default: MapView, Marker };
});

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'denied' })),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(() => Promise.resolve([])),
}));

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'denied' })),
  requestMediaLibraryPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'denied' })),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: { Images: 'Images' },
}));
