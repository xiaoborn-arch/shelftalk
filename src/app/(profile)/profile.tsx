import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { PriceTag } from '@/components/ui/price-tag';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import {
  followedProducts,
  followedStores,
  getCurrentUser,
  getProduct,
  getStore,
  pricesForProduct,
  priceAlerts,
} from '@/lib/queries';

export default function ProfileScreen() {
  const theme = useTheme();
  const me = getCurrentUser();
  const stores = followedStores(me);
  const products = followedProducts(me);
  const alerts = priceAlerts(me, 3);

  return (
    <Screen>
      {/* User header */}
      <Card style={styles.userCard}>
        <Avatar name={me.name} color={me.avatarColor} size={64} />
        <View style={styles.userInfo}>
          <ThemedText type="subtitle">{me.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            @{me.handle}
          </ThemedText>
          <View style={styles.stats}>
            <ThemedText type="smallBold">
              {me.followerIds.length} <ThemedText type="small" themeColor="textSecondary">followers</ThemedText>
            </ThemedText>
            <ThemedText type="smallBold">
              {me.followingIds.length} <ThemedText type="small" themeColor="textSecondary">following</ThemedText>
            </ThemedText>
          </View>
        </View>
      </Card>

      {/* ShelfTalk Plus */}
      <View style={[styles.plus, { backgroundColor: theme.primary }]}>
        <View style={styles.plusHeader}>
          <SymbolView name={{ ios: 'star.circle.fill', android: 'stars' }} size={24} tintColor={theme.onPrimary} />
          <ThemedText type="heading" style={{ color: theme.onPrimary }}>
            ShelfTalk Plus · $2.99/mo
          </ThemedText>
        </View>
        <ThemedText type="small" style={{ color: theme.onPrimary }}>
          Shopping list planner, maps and routes, and unlimited price alerts. Coming soon.
        </ThemedText>
      </View>

      {/* Price alerts */}
      <SectionHeader title="Price alerts" />
      <Card style={styles.listCard}>
        {alerts.map((alert, i) => {
          const dropped = alert.newPrice < alert.oldPrice;
          return (
            <View key={alert.id} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }]}>
              <View style={styles.rowInfo}>
                <ThemedText type="heading">{getProduct(alert.productId)?.name}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {dropped ? 'Dropped' : 'Went up'} from {formatPrice(alert.oldPrice)} at{' '}
                  {getStore(alert.storeId)?.name} this week
                </ThemedText>
              </View>
              <PriceTag price={alert.newPrice} trend={dropped ? 'down' : 'up'} />
            </View>
          );
        })}
      </Card>

      {/* Followed products */}
      <SectionHeader title="Products you follow" />
      <Card style={styles.listCard}>
        {products.map((product, i) => {
          const best = pricesForProduct(product.id)[0];
          return (
            <View key={product.id} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }]}>
              <View style={styles.rowInfo}>
                <ThemedText type="heading">{product.name}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {product.unit}
                  {best ? ` · Best at ${getStore(best.storeId)?.name}` : ''}
                </ThemedText>
              </View>
              {best ? <PriceTag price={best.price} trend={best.trend} /> : null}
            </View>
          );
        })}
      </Card>

      {/* Followed stores */}
      <SectionHeader title="Stores you follow" />
      <Card style={styles.listCard}>
        {stores.map((store, i) => (
          <View key={store.id} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }]}>
            <View style={styles.rowInfo}>
              <ThemedText type="heading">{store.name}</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {store.category} · {store.distanceMiles.toFixed(1)} mi
              </ThemedText>
            </View>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  userCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  userInfo: { flex: 1 },
  stats: { flexDirection: 'row', gap: Spacing.three, marginTop: Spacing.one },
  plus: {
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.one,
  },
  plusHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  listCard: { paddingVertical: 0, gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.three, gap: Spacing.two },
  rowInfo: { flex: 1 },
});
