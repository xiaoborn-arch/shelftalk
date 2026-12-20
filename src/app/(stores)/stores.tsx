import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';
import { Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useTheme } from '@/hooks/use-theme';
import { getCurrentUser, storesByCategory, type StoreFilter } from '@/lib/queries';
import { CATEGORIES } from '@/types/models';

const FILTERS: StoreFilter[] = ['All', ...CATEGORIES];

export default function StoresScreen() {
  const theme = useTheme();
  const { storeHref } = useDetailLinks();
  const [filter, setFilter] = useState<StoreFilter>('All');
  // Local only in Phase 1; saved follows come later.
  const [followed, setFollowed] = useState<Set<string>>(
    () => new Set(getCurrentUser().followedStoreIds),
  );

  const toggleFollow = (id: string) =>
    setFollowed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const list = storesByCategory(filter);

  return (
    <Screen>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroller}
        contentContainerStyle={styles.filters}>
        {FILTERS.map((f) => (
          <Pill key={f} label={f} selected={f === filter} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>

      {list.map((store) => (
        <Card key={store.id} style={styles.storeRow}>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push(storeHref(store.id))}
            style={({ pressed }) => [styles.storeInfo, pressed && styles.pressed]}>
            <View style={styles.nameRow}>
              <ThemedText type="heading">{store.name}</ThemedText>
              {store.verified ? (
                <SymbolView
                  name={{ ios: 'checkmark.seal.fill', android: 'verified' }}
                  size={16}
                  tintColor={theme.primary}
                  accessibilityLabel="Verified store"
                />
              ) : null}
            </View>
            <ThemedText type="caption" themeColor="textSecondary">
              {store.category} · {store.distanceMiles.toFixed(1)} mi · {store.hours}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {store.address}
            </ThemedText>
          </Pressable>
          <Pill
            label={followed.has(store.id) ? 'Following' : 'Follow'}
            selected={followed.has(store.id)}
            onPress={() => toggleFollow(store.id)}
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterScroller: { marginHorizontal: -Spacing.three },
  filters: { paddingHorizontal: Spacing.three, gap: Spacing.two },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  storeInfo: { flex: 1, gap: Spacing.half },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  pressed: { opacity: 0.7 },
});
