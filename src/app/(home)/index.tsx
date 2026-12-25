import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import {
  AllCategoryBadge,
  CategoryBadge,
  StoreBadge,
} from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { PostCard } from '@/components/ui/post-card';
import { ProductRow } from '@/components/ui/product-row';
import { PromoCard } from '@/components/ui/promo-card';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import type { StoreFilter } from '@/lib/queries';

const PROMO_WIDTH = 264;

const CATEGORY_CHIPS: readonly { value: StoreFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Grocery', label: 'Grocery' },
  { value: 'Gas', label: 'Gas' },
  { value: 'Restaurants', label: 'Dining' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Clothing', label: 'Clothing' },
];

export default function HomeScreen() {
  const theme = useTheme();
  const q = useQueries();
  const { productHref, storeHref } = useDetailLinks();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<StoreFilter>('All');
  const searching = query.trim().length > 0;

  const nearbyStores = q.storesByCategory(category);
  const offers = q
    .getPromotions()
    .filter((promo) => category === 'All' || q.getStore(promo.storeId)?.category === category);
  const deals = q.cheapestNearYou(5, category);
  const trending = q.trendingPosts(3, category);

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
          placeholder="Search products or stores"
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

      {searching ? (
        <SearchResults query={query} />
      ) : (
        <>
          {/* Category quick-filter row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.bleedScroller}
            contentContainerStyle={styles.categoryRow}>
            {CATEGORY_CHIPS.map((chip) => {
              const selected = chip.value === category;
              return (
                <Pressable
                  key={chip.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setCategory(chip.value)}
                  style={({ pressed }) => [styles.categoryChip, pressed && styles.pressed]}>
                  <View
                    style={[
                      styles.categoryRing,
                      { borderColor: selected ? theme.primary : 'transparent' },
                    ]}>
                    {chip.value === 'All' ? (
                      <AllCategoryBadge size={48} />
                    ) : (
                      <CategoryBadge category={chip.value} size={48} />
                    )}
                  </View>
                  <ThemedText
                    type="caption"
                    numberOfLines={1}
                    style={{
                      color: selected ? theme.primary : theme.textSecondary,
                      fontWeight: selected ? '700' : '500',
                    }}>
                    {chip.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Stores near you circular row */}
          <SectionHeader
            title="Stores near you"
            actionLabel="See all"
            onAction={() => router.navigate('/stores')}
          />
          <ScrollView
            key={`stores-${category}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.bleedScroller}
            contentContainerStyle={styles.storesRow}>
            {nearbyStores.map((store) => (
              <Pressable
                key={store.id}
                accessibilityRole="link"
                onPress={() => router.push(storeHref(store.id))}
                style={({ pressed }) => [styles.storeTile, pressed && styles.pressed]}>
                <StoreBadge store={store} size={62} shape="circle" />
                <ThemedText
                  type="caption"
                  numberOfLines={1}
                  style={styles.storeTileName}>
                  {store.name}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                  {store.distanceKm.toFixed(1)} km
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>

          {/* Today's offers carousel */}
          {offers.length ? (
            <>
              <SectionHeader title="Today's offers" />
              <ScrollView
                key={`offers-${category}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={PROMO_WIDTH + Spacing.three}
                decelerationRate="fast"
                contentContainerStyle={styles.promoRow}
                style={styles.bleedScroller}>
                {offers.map((promo) => (
                  <PromoCard
                    key={promo.id}
                    promo={promo}
                    storeName={q.getStore(promo.storeId)?.name}
                    href={
                      promo.productId
                        ? productHref(promo.productId, promo.storeId)
                        : storeHref(promo.storeId)
                    }
                    style={styles.promo}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}

          {/* Cheapest near you */}
          <SectionHeader title="Cheapest near you today" />
          {deals.length ? (
            <Card key={`deals-${category}`} style={styles.listCard}>
              {deals.map((deal, i) => (
                <ProductRow
                  key={deal.product.id}
                  title={deal.product.name}
                  subtitle={`${deal.product.unit} · Best at ${deal.bestStore.name}`}
                  leading={<StoreBadge store={deal.bestStore} size={40} shape="circle" />}
                  source={deal.best.source}
                  price={deal.best.price}
                  trend={deal.best.trend}
                  priceCaption={`${formatPrice(deal.competitor.price)} at ${deal.competitorStore.name}`}
                  href={productHref(deal.product.id)}
                  divider={i > 0}
                />
              ))}
            </Card>
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              No multi-store price comparisons in this category yet.
            </ThemedText>
          )}

          {/* Trending in Community */}
          <SectionHeader
            title="Trending in Community"
            actionLabel="See all"
            onAction={() => router.navigate('/community')}
          />
          {trending.length ? (
            trending.map((post) => (
              <PostCard key={post.id} post={post} showActions={false} />
            ))
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              No community posts in this category yet.
            </ThemedText>
          )}
        </>
      )}
    </Screen>
  );
}

function SearchResults({ query }: { query: string }) {
  const { productHref, storeHref } = useDetailLinks();
  const q = useQueries();
  const storeResults = q.searchStores(query);
  const productResults = q.searchProducts(query);

  if (!storeResults.length && !productResults.length) {
    return (
      <ThemedText type="small" themeColor="textSecondary" style={styles.noResults}>
        No products or stores match “{query.trim()}”.
      </ThemedText>
    );
  }

  return (
    <>
      {storeResults.length ? (
        <>
          <SectionHeader title="Stores" />
          <Card style={styles.listCard}>
            {storeResults.map((store, i) => (
              <ProductRow
                key={store.id}
                title={store.name}
                subtitle={`${store.category === 'Restaurants' ? 'Dining' : store.category} · ${store.distanceKm.toFixed(1)} km · ${store.address}`}
                leading={<StoreBadge store={store} size={40} shape="circle" />}
                badge={store.verified ? 'Verified' : undefined}
                href={storeHref(store.id)}
                divider={i > 0}
              />
            ))}
          </Card>
        </>
      ) : null}

      {productResults.length ? (
        <>
          <SectionHeader title="Products" />
          <Card style={styles.listCard}>
            {productResults.map((r, i) => (
              <ProductRow
                key={r.product.id}
                title={r.product.name}
                subtitle={`${r.product.unit} · ${r.product.category}`}
                leading={<StoreBadge store={r.store} size={40} shape="circle" />}
                price={r.cheapest.price}
                trend={r.cheapest.trend}
                priceCaption={`at ${r.store.name}`}
                href={productHref(r.product.id)}
                divider={i > 0}
              />
            ))}
          </Card>
        </>
      ) : null}
    </>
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
  bleedScroller: { marginHorizontal: -Spacing.three, flexGrow: 0, flexShrink: 0 },
  categoryRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
    paddingVertical: Spacing.half,
  },
  categoryChip: {
    alignItems: 'center',
    gap: Spacing.one,
    width: 60,
  },
  categoryRing: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 2,
  },
  storesRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  storeTile: {
    width: 76,
    alignItems: 'center',
    gap: 2,
  },
  storeTileName: {
    fontWeight: '600',
    marginTop: Spacing.half,
    textAlign: 'center',
  },
  promoRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.half,
  },
  promo: { width: PROMO_WIDTH },
  listCard: { paddingVertical: 0, gap: 0 },
  noResults: { textAlign: 'center', marginTop: Spacing.four },
  pressed: { opacity: 0.7 },
});
