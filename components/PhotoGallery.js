import React, { useState } from 'react';
import { View, ScrollView, Image, Modal, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import AppText from './ui/AppText';
import Surface from './ui/Surface';
import Button from './ui/Button';
import IconButton from './ui/IconButton';
import PressableScale from './ui/PressableScale';
import Icon from './icons/Icon';
import { useTheme } from '../context/ThemeContext';
import { useToast } from './feedback/ToastProvider';
import { getStageName } from '../utils/plantMath';

const PICKER_OPTIONS = { allowsEditing: true, aspect: [4, 3], quality: 0.8 };

const formatDate = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

/**
 * Photo journal. Same behaviour as before (camera or library → onAddPhoto),
 * with inline buttons instead of an alert menu and toasts for errors.
 */
export default function PhotoGallery({ plant, onAddPhoto }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [selected, setSelected] = useState(null);
  const photos = plant.photos || [];

  const pick = async (source) => {
    try {
      const perm =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== 'granted') {
        toast.show(
          source === 'camera' ? 'Allow camera access in Settings to take plant photos.' : 'Allow photo access in Settings to add plant photos.',
          { type: 'info', title: 'Permission needed' }
        );
        return;
      }
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
          : await ImagePicker.launchImageLibraryAsync({ ...PICKER_OPTIONS, mediaTypes: ImagePicker.MediaTypeOptions.Images });
      if (!result.canceled && result.assets?.[0]) {
        await onAddPhoto(plant.id, result.assets[0].uri);
        toast.show('Photo added to the journal.', { type: 'success' });
      }
    } catch (e) {
      toast.show(source === 'camera' ? 'Could not take a photo.' : 'Could not open your photos.', { type: 'error' });
    }
  };

  const thumb = 132;

  return (
    <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Icon name="camera" size={20} color={c.accentStrong} />
        <AppText variant="h3" style={{ marginLeft: 8, flex: 1 }} accessibilityRole="header">
          Photo journal
        </AppText>
        {photos.length ? (
          <AppText variant="caption" tone="muted">
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
          </AppText>
        ) : null}
      </View>
      <AppText variant="caption" tone="muted" style={{ marginBottom: theme.space.base }}>
        Each photo is tagged with the stage your plant was at.
      </AppText>

      {photos.length === 0 ? (
        <View style={[styles.empty, { borderColor: c.border, borderRadius: theme.radius.lg }]}>
          <Icon name="image" size={32} color={c.textMuted} />
          <AppText variant="callout" tone="muted" align="center" style={{ marginTop: 8 }}>
            No photos yet. Capture moments as your plant grows.
          </AppText>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -theme.space.lg }} contentContainerStyle={{ paddingHorizontal: theme.space.lg }}>
          {photos.map((photo, i) => (
            <PressableScale
              key={`${photo.timestamp}-${i}`}
              onPress={() => setSelected(photo)}
              accessibilityLabel={`Photo from ${formatDate(photo.timestamp)}, ${getStageName(photo.growthStage)}`}
              accessibilityHint="Opens the photo full screen"
              style={{ width: thumb, marginRight: 10 }}
            >
              <Image source={{ uri: photo.uri }} style={{ width: thumb, height: thumb, borderRadius: theme.radius.md, backgroundColor: c.sunken }} />
              <AppText variant="caption" style={{ marginTop: 6, fontFamily: theme.fontFamily.bodySemiBold }} numberOfLines={1}>
                {getStageName(photo.growthStage)}
              </AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {formatDate(photo.timestamp)}
              </AppText>
            </PressableScale>
          ))}
        </ScrollView>
      )}

      <View style={{ flexDirection: 'row', marginTop: theme.space.base }}>
        <Button title="Camera" icon="camera" variant="secondary" size="md" onPress={() => pick('camera')} style={{ flex: 1, marginRight: 8 }} />
        <Button title="Library" icon="image" variant="secondary" size="md" onPress={() => pick('library')} style={{ flex: 1 }} />
      </View>

      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)} statusBarTranslucent>
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(150)} style={styles.viewer}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSelected(null)} accessibilityLabel="Close photo" />
          {selected ? (
            <Image source={{ uri: selected.uri }} style={{ width: width - 32, height: Math.min(height * 0.7, width - 32) }} resizeMode="contain" />
          ) : null}
          {selected ? (
            <View style={[styles.caption, { bottom: insets.bottom + 32, borderRadius: theme.radius.lg }]}>
              <AppText variant="title" color="#FFFFFF">
                Stage {selected.growthStage} · {getStageName(selected.growthStage)}
              </AppText>
              <AppText variant="caption" color="rgba(255,255,255,0.75)">
                {formatDate(selected.timestamp)}
              </AppText>
            </View>
          ) : null}
          <IconButton icon="close" variant="glass" onPress={() => setSelected(null)} accessibilityLabel="Close photo" style={{ position: 'absolute', top: insets.top + 12, right: 16 }} />
        </Animated.View>
      </Modal>
    </Surface>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', padding: 24, borderWidth: 1.5, borderStyle: 'dashed' },
  viewer: { flex: 1, backgroundColor: 'rgba(6,16,11,0.94)', alignItems: 'center', justifyContent: 'center' },
  caption: { position: 'absolute', alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
});
