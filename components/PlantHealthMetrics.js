import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import AppText from './ui/AppText';
import Surface from './ui/Surface';
import PressableScale from './ui/PressableScale';
import Icon from './icons/Icon';
import HealthIndicator from './garden/HealthIndicator';
import { useTheme } from '../context/ThemeContext';
import {
  computeHealth,
  careResultValue,
  formatRelative,
  healthStatus,
  HEALTH_STATUS_LABEL,
  HEALTH_DECAY_PER_HOUR,
  CARE_BOOST,
} from '../utils/plantMath';

const ACTIONS = [
  { metric: 'water', label: 'Water', icon: 'droplet', last: 'lastWatered' },
  { metric: 'sunlight', label: 'Sunlight', icon: 'sun', last: 'lastSunlight' },
  { metric: 'care', label: 'Care', icon: 'heart', last: 'lastCared' },
];

const haptic = (style) => {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(style).catch(() => {});
};

/**
 * Care panel. Each action adds +30% to one metric (max 100%) exactly as before
 * the redesign. Health is cosmetic in the current game rules: it does not
 * change growth speed, and the copy here says so.
 *
 * onUpdateHealth(plantId, metric, newValue) – persists the value
 * onCare(metric, newValue)                  – optional, for visual effects
 */
export default function PlantHealthMetrics({ plant, onUpdateHealth, onCare, onAlreadyFull, now = Date.now() }) {
  const { theme } = useTheme();
  const c = theme.colors;
  if (!plant) return null;
  const health = computeHealth(plant, now);
  const status = healthStatus(health.overall);

  const handle = (metric) => {
    const current = health[metric];
    if (current >= 100) {
      haptic(Haptics.ImpactFeedbackStyle.Light);
      onAlreadyFull?.(metric);
      return;
    }
    haptic(Haptics.ImpactFeedbackStyle.Medium);
    const next = careResultValue(current);
    onUpdateHealth(plant.id, metric, next);
    onCare?.(metric, next);
  };

  return (
    <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="h3" accessibilityRole="header">
            Care
          </AppText>
          <AppText variant="caption" tone="muted" style={{ marginTop: 2 }}>
            Overall: {HEALTH_STATUS_LABEL[status]} · {Math.round(health.overall)}%
          </AppText>
        </View>
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: status === 'thirsty' ? (theme.mode === 'dark' ? 'rgba(255,138,115,0.16)' : '#F7DCD5') : c.surfaceAlt,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Icon name={status === 'thirsty' ? 'alert' : 'heart'} size={14} color={status === 'thirsty' ? c.danger : c.accentStrong} />
          <AppText variant="caption" color={status === 'thirsty' ? c.danger : c.accentStrong} style={{ marginLeft: 6, fontFamily: theme.fontFamily.bodySemiBold }}>
            {HEALTH_STATUS_LABEL[status]}
          </AppText>
        </View>
      </View>

      <View style={styles.columns}>
        {ACTIONS.map((a) => {
          const value = health[a.metric];
          const full = value >= 100;
          const tint = { water: c.water, sunlight: c.sunlight, care: c.care }[a.metric];
          return (
            <View key={a.metric} style={styles.column}>
              <HealthIndicator metric={a.metric} value={value} size={72} />
              <AppText variant="caption" tone="muted" style={{ marginTop: 2 }}>
                {formatRelative(health[a.last], now)}
              </AppText>
              <PressableScale
                onPress={() => handle(a.metric)}
                accessibilityLabel={full ? `${a.label} is full` : `Give ${a.label.toLowerCase()}, adds ${CARE_BOOST} percent`}
                accessibilityState={{ disabled: full }}
                scaleTo={0.92}
                style={[
                  styles.action,
                  {
                    borderRadius: theme.radius.pill,
                    backgroundColor: full ? c.sunken : tint,
                    opacity: full ? 0.75 : 1,
                  },
                ]}
              >
                <Icon name={full ? 'check' : a.icon} size={16} color={full ? c.textMuted : '#10291E'} />
                <AppText variant="callout" color={full ? c.textMuted : '#10291E'} style={{ marginLeft: 6, fontFamily: theme.fontFamily.bodySemiBold }}>
                  {full ? 'Full' : a.label}
                </AppText>
              </PressableScale>
            </View>
          );
        })}
      </View>

      <View style={[styles.note, { backgroundColor: c.sunken, borderRadius: theme.radius.md }]}>
        <Icon name="info" size={16} color={c.textMuted} />
        <AppText variant="caption" tone="muted" style={{ marginLeft: 8, flex: 1 }}>
          Each action adds {CARE_BOOST}%. Levels drop over time (water {HEALTH_DECAY_PER_HOUR.water}%/h, sunlight{' '}
          {HEALTH_DECAY_PER_HOUR.sunlight}%/h, care {HEALTH_DECAY_PER_HOUR.care}%/h). Growth itself follows time only.
        </AppText>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  columns: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { flex: 1, alignItems: 'center' },
  action: { marginTop: 10, minHeight: 44, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'flex-start', padding: 12, marginTop: 18 },
});
