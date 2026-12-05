import React from 'react';
import { View, Linking, Platform, StyleSheet } from 'react-native';
import AppText from './ui/AppText';
import Surface from './ui/Surface';
import Button from './ui/Button';
import Icon from './icons/Icon';
import { useTheme } from '../context/ThemeContext';
import { useToast } from './feedback/ToastProvider';

let MapView = null;
let Marker = null;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
}

// Where the seed was planted (captured at purchase, if permission was given).
export default function LocationMap({ plant }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const toast = useToast();
  const location = plant.location;
  const hasLocation = location && location.latitude != null && location.longitude != null;

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.space.base }}>
      <Icon name="mapPin" size={20} color={c.accentStrong} />
      <AppText variant="h3" style={{ marginLeft: 8 }} accessibilityRole="header">
        Planted at
      </AppText>
    </View>
  );

  if (!hasLocation) {
    return (
      <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
        {header}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Icon name="globe" size={28} color={c.textMuted} />
          <AppText variant="callout" tone="muted" style={{ marginLeft: 12, flex: 1 }}>
            No location was saved for this plant. Location is only recorded when you allow it while planting.
          </AppText>
        </View>
      </Surface>
    );
  }

  const openMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
    Linking.openURL(url).catch(() => toast.show('Could not open Maps.', { type: 'error' }));
  };

  return (
    <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
      {header}
      <View style={[styles.map, { borderRadius: theme.radius.lg, backgroundColor: c.sunken }]}>
        {MapView ? (
          <MapView
            style={StyleSheet.absoluteFill}
            initialRegion={{ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            userInterfaceStyle={theme.mode}
            accessibilityLabel={`Map showing ${location.address || 'the planting location'}`}
          >
            <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }} title={plant.name} description={location.address || 'Plant location'} pinColor="#1D4932" />
          </MapView>
        ) : (
          <View style={styles.fallback}>
            <Icon name="mapPin" size={32} color={c.accentStrong} />
            <AppText variant="caption" tone="muted" style={{ marginTop: 6 }}>
              {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
            </AppText>
          </View>
        )}
      </View>
      {location.address ? (
        <AppText variant="body" style={{ marginTop: theme.space.md }}>
          {location.address}
        </AppText>
      ) : null}
      <AppText variant="caption" tone="muted" style={{ marginTop: 2 }}>
        {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
      </AppText>
      <Button title="Open in Maps" iconRight="arrowRight" variant="ghost" size="md" onPress={openMaps} style={{ marginTop: theme.space.base }} />
    </Surface>
  );
}

const styles = StyleSheet.create({
  map: { height: 180, overflow: 'hidden' },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
