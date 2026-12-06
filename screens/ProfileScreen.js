import React, { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';
import { useConfirm } from '../components/feedback/ConfirmDialog';
import { useToast } from '../components/feedback/ToastProvider';
import AppScreen from '../components/ui/AppScreen';
import AppText from '../components/ui/AppText';
import Surface from '../components/ui/Surface';
import StatTile from '../components/ui/StatTile';
import SegmentedControl from '../components/ui/SegmentedControl';
import SectionHeader from '../components/ui/SectionHeader';
import Button from '../components/ui/Button';
import Icon from '../components/icons/Icon';
import { summarizeGarden } from '../utils/plantMath';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'monitor' },
];

const formatMemberSince = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
};

function InfoRow({ icon, label, value, first }) {
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <View style={[styles.infoRow, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.divider }]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Icon name={icon} size={18} color={c.textMuted} />
      <AppText variant="callout" tone="secondary" style={{ marginLeft: 10, width: 110 }}>
        {label}
      </AppText>
      <AppText variant="callout" style={{ flex: 1, textAlign: 'right' }} numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { theme, preference, setThemePreference } = useTheme();
  const { plants } = usePlants();
  const confirm = useConfirm();
  const toast = useToast();
  const [loggingOut, setLoggingOut] = useState(false);
  const c = theme.colors;
  const summary = useMemo(() => summarizeGarden(plants), [plants]);
  const name = user?.name || 'Gardener';
  const memberSince = formatMemberSince(user?.createdAt);

  const handleLogout = async () => {
    const ok = await confirm({ title: 'Log out?', message: 'You can log back in any time. Your plants stay saved to your account.', confirmLabel: 'Log out', icon: 'logout' });
    if (!ok) return;
    setLoggingOut(true);
    try {
      await logout();
    } catch (e) {
      toast.show('Could not log out. Please try again.', { type: 'error' });
      setLoggingOut(false);
    }
  };

  return (
    <AppScreen withTabBar>
      <LinearGradient colors={c.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.header, { borderRadius: theme.radius.xxl, marginTop: theme.space.base }]}>
        <View style={[styles.avatar, { borderColor: 'rgba(183,228,161,0.5)' }]}>
          <AppText variant="h1" color="#10291E">
            {name.charAt(0).toUpperCase()}
          </AppText>
        </View>
        <AppText variant="h2" color="#FFFFFF" style={{ marginTop: 12 }} accessibilityRole="header">
          {name}
        </AppText>
        {memberSince ? (
          <AppText variant="caption" color="rgba(255,255,255,0.75)" style={{ marginTop: 2 }}>
            Gardening since {memberSince}
          </AppText>
        ) : null}
      </LinearGradient>

      <View style={{ flexDirection: 'row', marginTop: theme.space.md }}>
        <StatTile compact icon="sprout" value={summary.total} label="Plants" style={{ marginRight: 8 }} />
        <StatTile compact icon="award" value={summary.grown} label="Fully grown" style={{ marginRight: 8 }} />
        <StatTile compact icon="cloud" value={summary.carbonOffset} decimals={2} unit="kg" label="Est. CO₂" />
      </View>

      <SectionHeader title="Appearance" style={{ marginTop: theme.space.xxl }} />
      <SegmentedControl options={THEME_OPTIONS} value={preference} onChange={setThemePreference} accessibilityLabel="Theme" />
      <AppText variant="caption" tone="muted" style={{ marginTop: 8 }}>
        System follows your phone's light or dark setting.
      </AppText>

      <SectionHeader title="Account" style={{ marginTop: theme.space.xxl }} />
      <Surface padding="sm" radius="xl">
        <InfoRow first icon="mail" label="Email" value={user?.email || '—'} />
        <InfoRow icon="calendar" label="Member since" value={memberSince || '—'} />
      </Surface>

      <Surface tone="sunken" shadow="none" padding="base" radius="lg" style={{ marginTop: theme.space.md, flexDirection: 'row', alignItems: 'flex-start' }}>
        <Icon name="shield" size={18} color={c.textMuted} />
        <AppText variant="caption" tone="muted" style={{ marginLeft: 8, flex: 1 }}>
          Purchases in GrowDollar are simulated. No payment details are stored.
        </AppText>
      </Surface>

      <Button title="Log out" icon="logout" variant="ghost" loading={loggingOut} onPress={handleLogout} style={{ marginTop: theme.space.xxl }} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#B7E4A1', alignItems: 'center', justifyContent: 'center', borderWidth: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, minHeight: 52 },
});
