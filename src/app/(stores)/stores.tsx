import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { StoreBadge } from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { toggleFollowStore, type StoreFilter } from '@/lib/queries';

const FILTERS: readonly { value: StoreFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Grocery', label: 'Grocery' },
  { value: 'Gas', label: 'Gas' },
  { value: 'Restaurants', label: 'Dining' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Clothing', label: 'Clothing' },
];

export default function StoresScreen() {
  const theme = useTheme();
  const { storeHref } = useDetailLinks();
  const q = useQueries();
  const [filter, setFilter] = useState<StoreFilter>('All');
  const [query, setQuery] = useState('');
  const followed = new Set(q.getCurrentUser().followedStoreIds);

  const normalizedQuery = query.trim().toLowerCase();
  const list = q.storesByCategory(filter).filter((store) => {
    if (!normalizedQuery) return true;
    const categoryLabel = store.category === 'Restaurants' ? 'dining' : store.category.toLowerCase();
    return (
      store.name.toLowerCase().includes(normalizedQuery) ||
      categoryLabel.includes(normalizedQuery) ||
      store.category.toLowerCase().includes(normalizedQuery) ||
      store.address.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <Screen>
      {/* Search */}
      <View style={[styles.search, { backgroundColor: theme.backgroundElement }]}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search' }}
          size={18}
          tintColor={theme.textSecondary}
        />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search stores or addresses"
          placeholderTextColor={theme.textSecondary}
          style={[styles.searchInput, { color: theme.text }]}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="never"
        />
        {query ? (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search">
            <SymbolView
              name={{ ios: 'xmark.circle.fill', android: 'cancel' }}
              size={18}
              tintColor={theme.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {/* Wrapping category chips */}
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pill
            key={f.value}
            label={f.label}
            selected={f.value === filter}
            onPress={() => setFilter(f.value)}
          />
        ))}
      </View>

      {list.length ? (
        list.map((store) => {
          const categoryLabel = store.category === 'Restaurants' ? 'Dining' : store.category;
          return (
            <Card key={store.id} style={styles.storeRow}>
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push(storeHref(store.id))}
                style={({ pressed }) => [styles.storeLink, pressed && styles.pressed]}>
                <StoreBadge store={store} size={44} shape="circle" />
                <View style={styles.storeInfo}>
                  <View style={styles.nameRow}>
                    <ThemedText type="heading" numberOfLines={1} style={styles.name}>
                      {store.name}
                    </ThemedText>
                    {store.verified ? (
                      <SymbolView
                        name={{ ios: 'checkmark.seal.fill', android: 'verified' }}
                        size={16}
                        tintColor={theme.primary}
                        accessibilityLabel="Verified store"
                      />
                    ) : null}
                  </View>
                  <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                    {categoryLabel} · {store.distanceKm.toFixed(1)} km · {store.hours}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                    {store.address}
                  </ThemedText>
                </View>
              </Pressable>
              <Pill
                label={followed.has(store.id) ? 'Following' : 'Follow'}
                selected={followed.has(store.id)}
                onPress={() => toggleFollowStore(store.id)}
              />
            </Card>
          );
        })
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
          No stores match “{query.trim()}”.
        </ThemedText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 16 },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  storeLink: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  storeInfo: { flex: 1, minWidth: 0, gap: Spacing.half },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  name: { flexShrink: 1 },
  empty: { textAlign: 'center', marginTop: Spacing.four },
  pressed: { opacity: 0.7 },
});
