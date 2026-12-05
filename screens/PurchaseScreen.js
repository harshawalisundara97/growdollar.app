import React, { useEffect, useRef, useState } from 'react';
import { View, Switch, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { usePlants } from '../context/PlantContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/feedback/ToastProvider';
import AppScreen, { MAX_CONTENT_WIDTH } from '../components/ui/AppScreen';
import AppHeader from '../components/ui/AppHeader';
import AppText from '../components/ui/AppText';
import Surface from '../components/ui/Surface';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';
import PressableScale from '../components/ui/PressableScale';
import SegmentedControl from '../components/ui/SegmentedControl';
import Icon from '../components/icons/Icon';
import PlantScene from '../components/plants/PlantScene';
import PlantArt from '../components/plants/PlantArt';
import {
  PLANT_CATALOG,
  MAX_STAGE,
  HOURS_PER_STAGE,
  computeFullGrowthImpact,
  getStageName,
} from '../utils/plantMath';

export const PRICE_LABEL = '$1.00';
const SIMULATED_PAYMENT_MS = 1500;

const PREVIEW_STAGES = [
  { value: 0, label: 'Seed' },
  { value: 5, label: 'Halfway' },
  { value: MAX_STAGE, label: 'Full grown' },
];

// Captures the device location if the user allows it. Same data as before.
async function getCurrentLocation() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return { location: null, denied: true };
    const position = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = position.coords;
    let address = null;
    try {
      const results = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (results.length > 0) {
        const a = results[0];
        address = [a.street, a.city, a.region, a.country].filter(Boolean).join(', ');
      }
    } catch (e) {
      // Reverse geocoding is optional.
    }
    return { location: { latitude, longitude, address: address || 'Location saved' }, denied: false };
  } catch (e) {
    return { location: null, denied: false };
  }
}

function TypeTile({ item, selected, onPress, width }) {
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={item.name}
      style={[
        styles.tile,
        {
          width,
          borderRadius: theme.radius.lg,
          backgroundColor: selected ? c.surfaceAlt : c.elevated,
          borderColor: selected ? c.accentStrong : c.border,
          borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <PlantArt type={item.name} stage={MAX_STAGE} color={item.color} size={width * 0.62} />
      <AppText variant="callout" align="center" numberOfLines={1} style={{ marginTop: 4, fontFamily: theme.fontFamily.bodySemiBold }}>
        {item.name}
      </AppText>
      {selected ? (
        <View style={[styles.check, { backgroundColor: c.accentStrong }]}>
          <Icon name="check" size={12} color={c.onPrimary} strokeWidth={3} />
        </View>
      ) : null}
    </PressableScale>
  );
}

export default function PurchaseScreen({ navigation }) {
  const { addPlant } = usePlants();
  const { theme } = useTheme();
  const c = theme.colors;
  const toast = useToast();
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState(PLANT_CATALOG[0]);
  const [previewStage, setPreviewStage] = useState(MAX_STAGE);
  const [saveLocation, setSaveLocation] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null); // { plant, locationSaved }
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const contentWidth = Math.min(width - theme.space.lg * 2, MAX_CONTENT_WIDTH);
  const gap = theme.space.md;
  const tileW = (contentWidth - gap * 2) / 3;
  const full = computeFullGrowthImpact(selected.name);

  const select = (item) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    setSelected(item);
  };

  const handlePlant = async () => {
    if (!addPlant) {
      toast.show('Plant service is not available. Please try again.', { type: 'error' });
      return;
    }
    setProcessing(true);
    try {
      let location = null;
      let denied = false;
      if (saveLocation) ({ location, denied } = await getCurrentLocation());
      // Simulated payment — no real charge is made.
      await new Promise((resolve) => setTimeout(resolve, SIMULATED_PAYMENT_MS));
      const plant = await addPlant(selected.name, selected.color, location);
      if (!plant) throw new Error('Failed to create plant');
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (!mounted.current) return;
      setResult({ plant, locationSaved: !!location, denied });
    } catch (error) {
      toast.show(error.message || 'Could not plant your seed. Please try again.', { type: 'error', title: 'Planting failed' });
    } finally {
      if (mounted.current) setProcessing(false);
    }
  };

  if (result) {
    const { plant, locationSaved, denied } = result;
    return (
      <AppScreen edges={['top', 'bottom']} contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <Animated.View entering={ZoomIn.springify().damping(14)} style={{ alignItems: 'center' }}>
          <PlantScene
            type={plant.type}
            stage={plant.growthStage}
            color={plant.color}
            width={contentWidth}
            height={contentWidth * 0.8}
            variant="preview"
            rounded={theme.radius.xxl}
            effect={{ type: 'stageUp', id: plant.id }}
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(200)}>
          <AppText variant="overline" tone="accent" align="center" style={{ marginTop: theme.space.xl }}>
            Seed planted
          </AppText>
          <AppText variant="h1" align="center" style={{ marginTop: 6 }} accessibilityRole="header">
            {plant.name}
          </AppText>
          <AppText variant="body" tone="secondary" align="center" style={{ marginTop: 8 }}>
            It reaches a new stage every {HOURS_PER_STAGE} hours, whether or not the app is open.
          </AppText>
          <View style={{ marginTop: theme.space.base, alignItems: 'center' }}>
            <AppText variant="caption" tone="muted" align="center">
              {locationSaved ? 'Planting location saved.' : denied ? 'Location permission was declined, so no location was saved.' : 'No location saved.'}
            </AppText>
            <AppText variant="caption" tone="muted" align="center" style={{ marginTop: 2 }}>
              Demo purchase — no payment was taken.
            </AppText>
            {plant.isLocalOnly ? (
              <AppText variant="caption" tone="danger" align="center" style={{ marginTop: 6 }}>
                This plant couldn't be saved to your account and will disappear when the app restarts.
              </AppText>
            ) : null}
          </View>
          <Button title="View my plant" iconRight="arrowRight" onPress={() => navigation.replace('PlantDetail', { plant })} style={{ marginTop: theme.space.xl }} />
          <Button title="Back to garden" variant="text" onPress={() => navigation.goBack()} style={{ marginTop: 4 }} />
        </Animated.View>
      </AppScreen>
    );
  }

  return (
    <AppScreen edges={['top', 'bottom']}>
      <AppHeader
        eyebrow="New plant"
        title="Choose a seed"
        right={<IconButton icon="close" onPress={() => navigation.goBack()} accessibilityLabel="Close" />}
      />

      <Animated.View entering={FadeIn.duration(250)}>
        <PlantScene
          key={`${selected.name}-${previewStage}`}
          type={selected.name}
          stage={previewStage}
          color={selected.color}
          width={contentWidth}
          height={Math.min(contentWidth * 0.82, 360)}
          variant="preview"
          rounded={theme.radius.xxl}
        />
        <View style={styles.previewLabel} pointerEvents="none">
          <View style={[styles.previewPill, { borderRadius: theme.radius.pill }]}>
            <AppText variant="caption" color="#FFFFFF">
              Preview · {getStageName(previewStage)}
            </AppText>
          </View>
        </View>
      </Animated.View>

      <View style={{ marginTop: theme.space.md }}>
        <SegmentedControl options={PREVIEW_STAGES} value={previewStage} onChange={setPreviewStage} accessibilityLabel="Preview growth stage" />
      </View>

      <AppText variant="h2" style={{ marginTop: theme.space.xl }}>
        {selected.name}
      </AppText>
      <AppText variant="body" tone="secondary" style={{ marginTop: 4 }}>
        {selected.tagline}
      </AppText>

      <View style={[styles.facts, { marginTop: theme.space.base }]}>
        {[
          { icon: 'sprout', value: `${MAX_STAGE + 1}`, label: 'stages' },
          { icon: 'clock', value: `${MAX_STAGE * HOURS_PER_STAGE} h`, label: 'to full growth' },
          { icon: 'cloud', value: `${full.carbonOffset.toFixed(2)} kg`, label: 'est. CO₂ when grown' },
        ].map((f, i) => (
          <View key={f.label} style={[styles.fact, { backgroundColor: c.surfaceAlt, borderRadius: theme.radius.md, marginLeft: i ? 8 : 0 }]}>
            <Icon name={f.icon} size={16} color={c.accentStrong} />
            <AppText variant="title" style={{ marginTop: 6 }}>
              {f.value}
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={2}>
              {f.label}
            </AppText>
          </View>
        ))}
      </View>

      <AppText variant="overline" tone="muted" style={{ marginTop: theme.space.xl, marginBottom: theme.space.md }}>
        All seeds
      </AppText>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {PLANT_CATALOG.map((item, i) => (
          <View key={item.id} style={{ marginRight: i % 3 === 2 ? 0 : gap, marginBottom: gap }}>
            <TypeTile item={item} selected={item.id === selected.id} onPress={() => select(item)} width={tileW} />
          </View>
        ))}
      </View>

      <Surface padding="base" radius="lg" style={{ marginTop: theme.space.md }}>
        <Pressable
          onPress={() => setSaveLocation((v) => !v)}
          accessibilityRole="switch"
          accessibilityState={{ checked: saveLocation }}
          accessibilityLabel="Save planting location"
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}
        >
          <View style={[styles.iconBadge, { backgroundColor: c.surfaceAlt }]}>
            <Icon name="mapPin" size={18} color={c.accentStrong} />
          </View>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <AppText variant="title">Save planting location</AppText>
            <AppText variant="caption" tone="muted">
              Optional. Your phone will ask for permission. Shown only on this plant's page.
            </AppText>
          </View>
          <Switch
            value={saveLocation}
            onValueChange={setSaveLocation}
            trackColor={{ true: c.accentStrong, false: c.track }}
            thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        </Pressable>
      </Surface>

      <Surface padding="base" radius="lg" style={{ marginTop: theme.space.md }}>
        <View style={styles.summaryRow}>
          <AppText variant="body">{selected.name} seed</AppText>
          <AppText variant="bodyStrong">{PRICE_LABEL}</AppText>
        </View>
        <View style={[styles.demo, { backgroundColor: c.sunken, borderRadius: theme.radius.sm }]}>
          <Icon name="info" size={14} color={c.textMuted} />
          <AppText variant="caption" tone="muted" style={{ marginLeft: 6, flex: 1 }}>
            Demo checkout — no real payment is taken and no card is needed.
          </AppText>
        </View>
      </Surface>

      <Button
        title={processing ? 'Planting…' : `Plant ${selected.name}`}
        icon="sprout"
        loading={processing}
        onPress={handlePlant}
        style={{ marginTop: theme.space.lg }}
        accessibilityHint="Simulated purchase. No payment is taken."
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 6 },
  check: { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  facts: { flexDirection: 'row' },
  fact: { flex: 1, padding: 12 },
  previewLabel: { position: 'absolute', top: 12, left: 0, right: 0, alignItems: 'center' },
  previewPill: { backgroundColor: 'rgba(8,26,18,0.45)', paddingHorizontal: 12, paddingVertical: 6 },
  iconBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  demo: { flexDirection: 'row', alignItems: 'center', padding: 10, marginTop: 10 },
});
