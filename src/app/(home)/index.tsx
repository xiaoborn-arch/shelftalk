import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { PostCard } from '@/components/ui/post-card';
import { ProductRow } from '@/components/ui/product-row';
import { PromoCard } from '@/components/ui/promo-card';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import {
  cheapestNearYou,
  getPromotions,
  getStore,
  searchProducts,
  trendingPosts,
} from '@/lib/queries';

const PROMO_WIDTH = 280;

export default function HomeScreen() {
  const theme = useTheme();
  const { productHref, storeHref } = useDetailLinks();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;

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
          placeholder="Search products"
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
          {/* Sponsored promotions */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={PROMO_WIDTH + Spacing.three}
            decelerationRate="fast"
            contentContainerStyle={styles.promoRow}
            style={styles.promoScroller}>
            {getPromotions().map((promo) => (
              <PromoCard
                key={promo.id}
                promo={promo}
                storeName={getStore(promo.storeId)?.name}
                href={
                  promo.productId
                    ? productHref(promo.productId, promo.storeId)
                    : storeHref(promo.storeId)
                }
                style={styles.promo}
              />
            ))}
          </ScrollView>

          {/* Cheapest near you */}
          <SectionHeader title="Cheapest near you today" />
          <Card style={styles.listCard}>
            {cheapestNearYou(5).map((deal, i) => (
              <ProductRow
                key={deal.product.id}
                title={deal.product.name}
                subtitle={`${deal.product.unit} · Best at ${deal.bestStore.name}`}
                price={deal.best.price}
                trend={deal.best.trend}
                priceCaption={`${formatPrice(deal.competitor.price)} at ${deal.competitorStore.name}`}
                href={productHref(deal.product.id)}
                divider={i > 0}
              />
            ))}
          </Card>

          {/* Trending in Community */}
          <SectionHeader
            title="Trending in Community"
            actionLabel="See all"
            onAction={() => router.navigate('/community')}
          />
          {trendingPosts(3).map((post) => (
            <PostCard key={post.id} post={post} showActions={false} />
          ))}
        </>
      )}
    </Screen>
  );
}

function SearchResults({ query }: { query: string }) {
  const { productHref } = useDetailLinks();
  const results = searchProducts(query);

  if (!results.length) {
    return (
      <ThemedText type="small" themeColor="textSecondary" style={styles.noResults}>
        No products match “{query.trim()}”.
      </ThemedText>
    );
  }

  return (
    <Card style={styles.listCard}>
      {results.map((r, i) => (
        <ProductRow
          key={r.product.id}
          title={r.product.name}
          subtitle={`${r.product.unit} · ${r.product.category}`}
          price={r.cheapest.price}
          trend={r.cheapest.trend}
          priceCaption={`at ${r.store.name}`}
          href={productHref(r.product.id)}
          divider={i > 0}
        />
      ))}
    </Card>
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
  promoScroller: { marginHorizontal: -Spacing.three },
  promoRow: { paddingHorizontal: Spacing.three, gap: Spacing.three },
  promo: { width: PROMO_WIDTH },
  listCard: { paddingVertical: 0, gap: 0 },
  noResults: { textAlign: 'center', marginTop: Spacing.four },
});
