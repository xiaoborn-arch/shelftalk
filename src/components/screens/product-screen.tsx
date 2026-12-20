import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { LineChart } from '@/components/ui/line-chart';
import { Pill } from '@/components/ui/pill';
import { PriceTag } from '@/components/ui/price-tag';
import { ProductRow } from '@/components/ui/product-row';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Stat } from '@/components/ui/stat';
import { Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useTheme } from '@/hooks/use-theme';
import { formatChange, formatPrice } from '@/lib/format';
import {
  compareAtStores,
  getCurrentUser,
  getProduct,
  priceSeries,
  seriesStats,
} from '@/lib/queries';
import type { PriceRange, Product } from '@/types/models';

const RANGES = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
] as const satisfies readonly { value: PriceRange; label: string }[];

/** "All stores" in the store picker: the chart shows the average across stores. */
const ALL = 'all';

/** Product page, shared by the Home and Stores stacks (see src/app/(home|stores)/product/[id].tsx). */
export default function ProductScreen() {
  const { id, storeId } = useLocalSearchParams<{ id: string; storeId?: string }>();
  const product = getProduct(id);

  if (!product) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Not found' }} />
        <ThemedText themeColor="textSecondary">This product could not be found.</ThemedText>
      </Screen>
    );
  }

  return <ProductDetail product={product} initialStoreId={storeId} />;
}

function ProductDetail({ product, initialStoreId }: { product: Product; initialStoreId?: string }) {
  const theme = useTheme();
  const { storeHref } = useDetailLinks();
  const productId = product.id;
  const comparisons = compareAtStores(productId);
  const cheapest = comparisons[0];

  const [range, setRange] = useState<PriceRange>('month');
  const [selectedStore, setSelectedStore] = useState<string>(() =>
    initialStoreId && comparisons.some((c) => c.storeId === initialStoreId) ? initialStoreId : ALL,
  );
  // Local only in Phase 2; saved follows come later.
  const [following, setFollowing] = useState(() =>
    getCurrentUser().followedProductIds.includes(productId),
  );

  const points = useMemo(
    () => priceSeries(productId, range, selectedStore === ALL ? undefined : selectedStore),
    [productId, range, selectedStore],
  );
  const stats = seriesStats(points);
  const changeColor = !stats
    ? undefined
    : stats.change < 0
      ? theme.priceDown
      : stats.change > 0
        ? theme.priceUp
        : theme.priceFlat;

  return (
    <Screen>
      <Stack.Screen options={{ title: product.name }} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <ThemedText type="subtitle">{product.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {product.unit} · {product.category}
          </ThemedText>
          {cheapest ? (
            <View style={styles.cheapestRow}>
              <PriceTag price={cheapest.price} trend={cheapest.trend} />
              <ThemedText type="caption" themeColor="textSecondary">
                lowest today at {cheapest.store.name}
              </ThemedText>
            </View>
          ) : null}
        </View>
        <Pill
          label={following ? 'Following' : 'Follow'}
          selected={following}
          onPress={() => setFollowing((f) => !f)}
        />
      </View>

      {/* Price history */}
      <Card style={styles.chartCard}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.storeScroller}
          contentContainerStyle={styles.storePills}>
          <Pill
            label="All stores (avg)"
            selected={selectedStore === ALL}
            onPress={() => setSelectedStore(ALL)}
          />
          {comparisons.map((c) => (
            <Pill
              key={c.storeId}
              label={c.store.name}
              selected={selectedStore === c.storeId}
              onPress={() => setSelectedStore(c.storeId)}
            />
          ))}
        </ScrollView>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} />
        <LineChart points={points} />
      </Card>

      {/* Stats for the selected range */}
      {stats ? (
        <View style={styles.stats}>
          <Stat label="Lowest" value={formatPrice(stats.low)} />
          <Stat label="Highest" value={formatPrice(stats.high)} />
          <Stat label="Change" value={formatChange(stats.change, stats.changePct)} color={changeColor} />
        </View>
      ) : null}

      {/* Compare */}
      <SectionHeader title="Compare at other stores" />
      {comparisons.length ? (
        <Card style={styles.listCard}>
          {comparisons.map((c, i) => (
            <ProductRow
              key={c.storeId}
              title={c.store.name}
              subtitle={`${c.store.category} · ${c.store.distanceMiles.toFixed(1)} mi`}
              price={c.price}
              trend={c.trend}
              priceCaption={`${formatPrice(c.previousPrice)} last week`}
              badge={i === 0 && comparisons.length > 1 ? 'Cheapest' : undefined}
              href={storeHref(c.storeId)}
              divider={i > 0}
            />
          ))}
        </Card>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          No stores have reported this product yet.
        </ThemedText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.three },
  headerInfo: { flex: 1, gap: Spacing.half },
  cheapestRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: Spacing.one },
  chartCard: { gap: Spacing.three },
  storeScroller: { marginHorizontal: -Spacing.three },
  storePills: { paddingHorizontal: Spacing.three, gap: Spacing.two },
  stats: { flexDirection: 'row', gap: Spacing.two },
  listCard: { paddingVertical: 0, gap: 0 },
});
