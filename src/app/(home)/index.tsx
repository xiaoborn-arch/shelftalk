import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { PostCard } from '@/components/ui/post-card';
import { PriceTag } from '@/components/ui/price-tag';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import { cheapestNearYou, getPromotions, getStore, trendingPosts } from '@/lib/queries';

const PROMO_WIDTH = 280;

export default function HomeScreen() {
  const theme = useTheme();
  const promos = getPromotions();
  const deals = cheapestNearYou(5);
  const trending = trendingPosts(3);

  return (
    <Screen>
      {/* Search (filtering arrives in Phase 2) */}
      <View style={[styles.search, { backgroundColor: theme.backgroundElement }]}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search' }}
          size={18}
          tintColor={theme.textSecondary}
        />
        <TextInput
          placeholder="Search products"
          placeholderTextColor={theme.textSecondary}
          style={[styles.searchInput, { color: theme.text }]}
          returnKeyType="search"
        />
      </View>

      {/* Sponsored promotions */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={PROMO_WIDTH + Spacing.three}
        decelerationRate="fast"
        contentContainerStyle={styles.promoRow}
        style={styles.promoScroller}>
        {promos.map((promo) => (
          <Pressable
            key={promo.id}
            style={({ pressed }) => [styles.promo, { backgroundColor: promo.color, opacity: pressed ? 0.85 : 1 }]}>
            <View style={styles.sponsoredBadge}>
              <ThemedText type="caption" style={styles.sponsoredText}>
                Sponsored
              </ThemedText>
            </View>
            <ThemedText type="subtitle" style={styles.promoText}>
              {promo.headline}
            </ThemedText>
            <ThemedText type="small" style={styles.promoText}>
              {promo.detail}
            </ThemedText>
            <ThemedText type="caption" style={styles.promoStore}>
              {getStore(promo.storeId)?.name}
            </ThemedText>
          </Pressable>
        ))}
      </ScrollView>

      {/* Cheapest near you */}
      <SectionHeader title="Cheapest near you today" />
      <Card style={styles.listCard}>
        {deals.map((deal, i) => (
          <View
            key={deal.product.id}
            style={[styles.dealRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }]}>
            <View style={styles.dealInfo}>
              <ThemedText type="heading">{deal.product.name}</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {deal.product.unit} · Best at {deal.bestStore.name}
              </ThemedText>
            </View>
            <View style={styles.dealPrices}>
              <PriceTag price={deal.best.price} trend={deal.best.trend} />
              <ThemedText type="caption" themeColor="textSecondary">
                {formatPrice(deal.competitor.price)} at {deal.competitorStore.name}
              </ThemedText>
            </View>
          </View>
        ))}
      </Card>

      {/* Trending in Community */}
      <SectionHeader
        title="Trending in Community"
        actionLabel="See all"
        onAction={() => router.navigate('/community')}
      />
      {trending.map((post) => (
        <PostCard key={post.id} post={post} showActions={false} />
      ))}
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
  promoScroller: { marginHorizontal: -Spacing.three },
  promoRow: { paddingHorizontal: Spacing.three, gap: Spacing.three },
  promo: {
    width: PROMO_WIDTH,
    minHeight: 150,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.one,
  },
  sponsoredBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    marginBottom: Spacing.two,
  },
  sponsoredText: { color: '#FFFFFF' },
  promoText: { color: '#FFFFFF' },
  promoStore: { color: 'rgba(255,255,255,0.8)', marginTop: 'auto' },
  listCard: { paddingVertical: 0, gap: 0 },
  dealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  dealInfo: { flex: 1 },
  dealPrices: { alignItems: 'flex-end' },
});
