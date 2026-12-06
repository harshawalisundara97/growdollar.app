import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { usePlants } from '../context/PlantContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmDialog';
import PlantScene from '../components/plants/PlantScene';
import GrowthProgress from '../components/garden/GrowthProgress';
import GrowthTimeline from '../components/GrowthTimeline';
import PlantHealthMetrics from '../components/PlantHealthMetrics';
import EnvironmentalImpact from '../components/EnvironmentalImpact';
import PhotoGallery from '../components/PhotoGallery';
import LocationMap from '../components/LocationMap';
import AppText from '../components/ui/AppText';
import Surface from '../components/ui/Surface';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';
import Chip from '../components/ui/Chip';
import Icon from '../components/icons/Icon';
import { MAX_CONTENT_WIDTH } from '../components/ui/AppScreen';
import useNow from '../hooks/useNow';
import useReducedMotion from '../hooks/useReducedMotion';
import {
  MAX_STAGE,
  getStageName,
  isFullyGrown,
  lifecycleProgress,
  msToFullGrowth,
  formatDuration,
} from '../utils/plantMath';

const CARE_TOAST = {
  water: { type: 'water', text: 'Watered. Water level is now' },
  sunlight: { type: 'sun', text: 'Sunlight given. Sunlight is now' },
  care: { type: 'care', text: 'Cared for. Care is now' },
};

const formatPlanted = (ts) =>
  new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

// Signature screen: immersive scene + growth, care, impact, photos, location.
export default function PlantDetailScreen({ route, navigation }) {
  const { plant: initialPlant } = route.params || {};
  const { plants, deletePlant, updatePlantHealth, addPlantPhoto } = usePlants();
  const { theme } = useTheme();
  const c = theme.colors;
  const toast = useToast();
  const confirm = useConfirm();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const now = useNow(30000);
  const [plant, setPlant] = useState(initialPlant || null);
  const [effect, setEffect] = useState(null);
  const plantId = initialPlant?.id;
  const prevStage = useRef(initialPlant?.growthStage ?? null);

  // Keep in sync with context; leave the screen if the plant was removed.
  useEffect(() => {
    if (!plantId) return;
    const updated = plants.find((p) => p.id === plantId);
    if (updated) setPlant(updated);
    else navigation.goBack();
  }, [plants, plantId, navigation]);

  // Celebrate a real stage change (driven by the existing 60 s growth tick).
  useEffect(() => {
    if (!plant) return;
    const prev = prevStage.current;
    prevStage.current = plant.growthStage;
    if (prev != null && plant.growthStage > prev) {
      setEffect({ type: 'stageUp', id: Date.now() });
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      toast.show(`${plant.name} reached ${getStageName(plant.growthStage)}.`, { type: 'success', title: 'New growth stage' });
    }
  }, [plant, toast]);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const heroH = Math.min(Math.max(height * 0.52, 340), 480);

  const heroStyle = useAnimatedStyle(() => {
    if (reduced) return {};
    const y = scrollY.value;
    return {
      // Hidden once fully covered, so it never shows past the end of the sheet.
      opacity: interpolate(y, [heroH * 0.95, heroH * 1.1], [1, 0], Extrapolation.CLAMP),
      transform: [
        { translateY: y < 0 ? y : Math.min(y, heroH * 1.1) * 0.45 },
        { scale: interpolate(y, [-160, 0], [1.25, 1], Extrapolation.CLAMP) },
      ],
    };
  }, [reduced, heroH]);

  const topBarStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [heroH * 0.55, heroH * 0.8], [0, 1], Extrapolation.CLAMP),
  }));
  // The stage chip makes way for the collapsed title.
  const chipStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [heroH * 0.4, heroH * 0.6], [1, 0], Extrapolation.CLAMP),
  }));

  const handleCare = useCallback(
    (metric, value) => {
      setEffect({ type: metric, id: Date.now() });
      const t = CARE_TOAST[metric];
      toast.show(`${t.text} ${Math.round(value)}%.`, { type: t.type, duration: 1800 });
    },
    [toast]
  );

  const handleAlreadyFull = useCallback(
    (metric) => toast.show(`${metric === 'sunlight' ? 'Sunlight' : metric === 'water' ? 'Water' : 'Care'} is already at 100%.`, { type: 'info', duration: 1800 }),
    [toast]
  );

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Remove ${plant.name}?`,
      message: plant.isLocalOnly
        ? 'This plant only exists on this device and will be removed.'
        : 'This permanently deletes the plant, its care history and photos from your account.',
      confirmLabel: 'Delete plant',
      destructive: true,
      icon: 'trash',
    });
    if (!ok) return;
    try {
      await deletePlant(plant.id);
      // The sync effect above navigates back once the plant is gone.
    } catch (e) {
      toast.show('Could not delete the plant. Please try again.', { type: 'error' });
    }
  };

  if (!plant) return null;

  const grown = isFullyGrown(plant);
  const lifecycle = Math.round(lifecycleProgress(plant.purchasedAt, now) * 100);

  return (
    <View style={{ flex: 1, backgroundColor: c.background, overflow: 'hidden' }}>
      <StatusBar style="light" />

      <Animated.View style={[styles.hero, { height: heroH }, heroStyle]}>
        <PlantScene
          type={plant.type}
          stage={plant.growthStage}
          color={plant.color}
          width={width}
          height={heroH}
          variant="hero"
          effect={effect}
          style={{ alignSelf: 'center' }}
        />
        <LinearGradient colors={['rgba(8,26,18,0.45)', 'transparent']} style={[styles.topShade, { height: insets.top + 80 }]} pointerEvents="none" />
      </Animated.View>

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: heroH - 36, flexGrow: 1 }}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: c.background,
              borderTopLeftRadius: theme.radius.xxl,
              borderTopRightRadius: theme.radius.xxl,
              paddingHorizontal: theme.space.lg,
              paddingBottom: insets.bottom + theme.space.huge,
            },
          ]}
        >
          <View style={{ width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' }}>
            <View style={[styles.grabber, { backgroundColor: c.track }]} />

            <AppText variant="overline" tone="accent">
              {plant.type}
            </AppText>
            <AppText variant="h1" accessibilityRole="header" style={{ marginTop: 4 }}>
              {plant.name}
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
              <Icon name="calendar" size={14} color={c.textMuted} />
              <AppText variant="caption" tone="muted" style={{ marginLeft: 6 }}>
                Planted {formatPlanted(plant.purchasedAt)}
              </AppText>
            </View>

            {plant.isLocalOnly ? (
              <View style={[styles.warning, { borderRadius: theme.radius.md, backgroundColor: theme.mode === 'dark' ? 'rgba(255,138,115,0.14)' : '#F7DCD5' }]}>
                <Icon name="alert" size={16} color={c.danger} />
                <AppText variant="caption" color={c.danger} style={{ marginLeft: 8, flex: 1 }}>
                  This plant couldn't be saved to your account and will disappear when the app restarts.
                </AppText>
              </View>
            ) : null}

            <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <GrowthProgress plant={plant} now={now} size={116} showCaption={false} />
                <View style={{ flex: 1, marginLeft: theme.space.base }}>
                  <AppText variant="overline" tone="muted">
                    Growth
                  </AppText>
                  <AppText variant="h3" style={{ marginTop: 2 }}>
                    {getStageName(plant.growthStage)}
                  </AppText>
                  <AppText variant="callout" tone="secondary" style={{ marginTop: 4 }}>
                    {grown
                      ? 'Fully grown — this plant has reached its final stage.'
                      : `${lifecycle}% of its life cycle · fully grown in ${formatDuration(msToFullGrowth(plant.purchasedAt, now))}`}
                  </AppText>
                  <AppText variant="caption" tone="muted" style={{ marginTop: 6 }}>
                    Growing for {formatDuration(now - plant.purchasedAt)} · 2 h per stage
                  </AppText>
                </View>
              </View>
            </Surface>

            <PlantHealthMetrics
              plant={plant}
              now={now}
              onUpdateHealth={updatePlantHealth}
              onCare={handleCare}
              onAlreadyFull={handleAlreadyFull}
            />

            <GrowthTimeline plant={plant} now={now} />

            <EnvironmentalImpact plant={plant} />

            <PhotoGallery plant={plant} onAddPhoto={addPlantPhoto} />

            <LocationMap plant={plant} />

            <Button
              title="Delete plant"
              icon="trash"
              variant="ghost"
              onPress={handleDelete}
              style={{ marginTop: theme.space.xxl }}
              accessibilityHint="Asks for confirmation before deleting"
            />
          </View>
        </View>
      </Animated.ScrollView>

      {/* Solid top bar that fades in once the hero scrolls away */}
      <Animated.View
        pointerEvents="none"
        style={[styles.topBar, { height: insets.top + 60, backgroundColor: c.background, borderBottomColor: c.border }, topBarStyle]}
      >
        <AppText variant="title" numberOfLines={1} style={{ marginTop: insets.top + 18, marginHorizontal: 72, textAlign: 'center' }}>
          {plant.name}
        </AppText>
      </Animated.View>

      <View style={[styles.controls, { top: insets.top + 8 }]} pointerEvents="box-none">
        <IconButton icon="chevronLeft" variant="glass" onPress={() => navigation.goBack()} accessibilityLabel="Back" />
        <Animated.View style={chipStyle} pointerEvents="none">
          <Chip
            label={grown ? 'Masterpiece' : `Stage ${plant.growthStage} of ${MAX_STAGE}`}
            icon={grown ? 'award' : 'sprout'}
            tone="glass"
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0 },
  sheet: { paddingTop: 12, minHeight: 400, flexGrow: 1 },
  grabber: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  warning: { flexDirection: 'row', alignItems: 'flex-start', padding: 12, marginTop: 12 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  controls: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
