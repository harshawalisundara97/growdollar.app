import React, { useMemo, useState, useCallback } from 'react';
import { View, FlatList, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { usePlants } from '../context/PlantContext';
import { useTheme } from '../context/ThemeContext';
import AppHeader from '../components/ui/AppHeader';
import Chip from '../components/ui/Chip';
import EmptyState from '../components/ui/EmptyState';
import IconButton from '../components/ui/IconButton';
import { PlantCardSkeleton } from '../components/ui/Skeleton';
import { MAX_CONTENT_WIDTH } from '../components/ui/AppScreen';
import PlantCard from '../components/PlantCard';
import Icon from '../components/icons/Icon';
import useNow from '../hooks/useNow';
import { isFullyGrown, needsCare } from '../utils/plantMath';

export const PLANT_FILTERS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'growing', label: 'Growing', test: (p) => !isFullyGrown(p) },
  { key: 'grown', label: 'Fully grown', test: (p) => isFullyGrown(p) },
  { key: 'care', label: 'Needs care', test: (p, now) => needsCare(p, now) },
];

// Full plant collection with filters (existing data only).
export default function MyPlantsScreen({ navigation }) {
  const { plants, isLoading } = usePlants();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const now = useNow(30000);
  const [filter, setFilter] = useState('all');

  const pad = theme.space.lg;
  const contentWidth = Math.min(width - pad * 2, MAX_CONTENT_WIDTH);
  const gap = theme.space.md;
  const columns = contentWidth < 300 ? 1 : 2;
  const cardWidth = columns === 1 ? contentWidth : (contentWidth - gap) / 2;

  const counts = useMemo(
    () => Object.fromEntries(PLANT_FILTERS.map((f) => [f.key, plants.filter((p) => f.test(p, now)).length])),
    [plants, now]
  );
  const data = useMemo(() => {
    const active = PLANT_FILTERS.find((f) => f.key === filter) || PLANT_FILTERS[0];
    return [...plants].filter((p) => active.test(p, now)).sort((a, b) => (b.purchasedAt || 0) - (a.purchasedAt || 0));
  }, [plants, filter, now]);

  const open = useCallback((plant) => navigation.navigate('PlantDetail', { plant }), [navigation]);

  const header = (
    <View>
      <AppHeader
        onBack={() => navigation.goBack()}
        eyebrow="Collection"
        title="My plants"
        right={<IconButton icon="plus" variant="accent" onPress={() => navigation.navigate('Purchase')} accessibilityLabel="Plant a new seed" />}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: theme.space.lg, marginHorizontal: -pad }} contentContainerStyle={{ paddingHorizontal: pad }}>
        {PLANT_FILTERS.map((f) => (
          <Chip
            key={f.key}
            label={`${f.label} · ${counts[f.key] ?? 0}`}
            selected={filter === f.key}
            onPress={() => setFilter(f.key)}
            style={{ marginRight: 8 }}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <FlatList
        key={columns}
        data={isLoading ? [] : data}
        keyExtractor={(item) => String(item.id)}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { justifyContent: 'space-between' } : undefined}
        renderItem={({ item, index }) => (
          <PlantCard plant={item} onPress={open} animIndex={index} width={cardWidth} now={now} style={{ marginBottom: gap }} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <PlantCardSkeleton style={{ width: cardWidth }} />
              <PlantCardSkeleton style={{ width: cardWidth }} />
            </View>
          ) : plants.length === 0 ? (
            <EmptyState
              illustration={<Icon name="sprout" size={56} color={theme.colors.accentStrong} />}
              title="No plants yet"
              message="Your collection starts with a single seed."
              actionLabel="Plant a seed"
              actionIcon="sprout"
              onAction={() => navigation.navigate('Purchase')}
            />
          ) : (
            <EmptyState
              illustration={<Icon name="filter" size={48} color={theme.colors.textMuted} />}
              title="Nothing here"
              message="No plants match this filter right now."
              secondaryLabel="Show all plants"
              onSecondary={() => setFilter('all')}
            />
          )
        }
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top, paddingBottom: insets.bottom + theme.space.xxl, paddingHorizontal: pad },
          width > MAX_CONTENT_WIDTH + pad * 2 && { width: MAX_CONTENT_WIDTH + pad * 2, alignSelf: 'center' },
        ]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        windowSize={7}
        removeClippedSubviews
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
});
