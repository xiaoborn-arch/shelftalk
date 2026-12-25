import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { StoreBadge } from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { ProductRow } from '@/components/ui/product-row';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction } from '@/lib/confirm';
import { formatPrice } from '@/lib/format';
import { resetLocalData, resetOnboarding } from '@/lib/queries';

export default function ProfileScreen() {
  const theme = useTheme();
  const q = useQueries();
  const { productHref, storeHref } = useDetailLinks();
  const me = q.getCurrentUser();
  const postal = q.getUserPostalCode();
  const stores = q.followedStores(me);
  const products = q.followedProducts(me);
  const alerts = q.priceAlerts(me, 3);
  const shared = q.sharedPriceCount();

  return (
    <Screen>
      {/* User header */}
      <Card style={styles.userCard}>
        <Avatar name={me.name} color={me.avatarColor} size={64} />
        <View style={styles.userInfo}>
          <ThemedText type="subtitle">{me.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            @{me.handle}
            {postal ? ` · ${postal}` : ''}
          </ThemedText>
          <View style={styles.stats}>
            <Count value={me.followerIds.length} label="followers" />
            <Count value={me.followingIds.length} label="following" />
            <Count value={shared} label={shared === 1 ? 'price shared' : 'prices shared'} />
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
      {alerts.length ? (
        <Card style={styles.listCard}>
          {alerts.map((alert, i) => {
            const dropped = alert.newPrice < alert.oldPrice;
            const product = q.getProduct(alert.productId);
            const store = q.getStore(alert.storeId);
            return (
              <ProductRow
                key={alert.id}
                title={product?.name ?? 'Product'}
                subtitle={`${dropped ? 'Dropped' : 'Went up'} from ${formatPrice(alert.oldPrice)} at ${
                  store?.name ?? 'a store'
                } this week`}
                leading={store ? <StoreBadge store={store} size={40} shape="circle" /> : undefined}
                price={alert.newPrice}
                trend={dropped ? 'down' : 'up'}
                href={productHref(alert.productId, alert.storeId)}
                divider={i > 0}
              />
            );
          })}
        </Card>
      ) : (
        <Empty text="No price changes on the products you follow this week." />
      )}

      {/* Followed products */}
      <SectionHeader title={`Products you follow (${products.length})`} />
      {products.length ? (
        <Card style={styles.listCard}>
          {products.map((product, i) => {
            const best = q.pricesForProduct(product.id)[0];
            const bestStore = best && q.getStore(best.storeId);
            return (
              <ProductRow
                key={product.id}
                title={product.name}
                subtitle={`${product.unit}${bestStore ? ` · Best at ${bestStore.name}` : ''}`}
                leading={bestStore ? <StoreBadge store={bestStore} size={40} shape="circle" /> : undefined}
                price={best?.price}
                trend={best?.trend}
                href={productHref(product.id)}
                divider={i > 0}
              />
            );
          })}
        </Card>
      ) : (
        <Empty text="Tap Follow on any product page to track its price here." />
      )}

      {/* Followed stores */}
      <SectionHeader title={`Stores you follow (${stores.length})`} />
      {stores.length ? (
        <Card style={styles.listCard}>
          {stores.map((store, i) => (
            <ProductRow
              key={store.id}
              title={store.name}
              subtitle={`${store.category} · ${store.distanceKm.toFixed(1)} km`}
              leading={<StoreBadge store={store} size={40} shape="circle" />}
              href={storeHref(store.id)}
              divider={i > 0}
            />
          ))}
        </Card>
      ) : (
        <Empty text="Follow stores from the Stores tab to see their posts first." />
      )}

      {/* Settings */}
      <SectionHeader title="Settings" />
      <Pressable
        accessibilityRole="button"
        onPress={resetOnboarding}
        style={({ pressed }) => [
          styles.settingButton,
          { backgroundColor: theme.card, borderColor: theme.border },
          pressed && styles.pressed,
        ]}>
        <ThemedText type="smallBold">Reset Onboarding</ThemedText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          confirmAction(
            'Reset local data?',
            'This deletes your posts, replies, votes, follows and receipts on this device.',
            'Reset',
            resetLocalData,
          )
        }
        style={({ pressed }) => [styles.reset, { borderColor: theme.border }, pressed && styles.pressed]}>
        <ThemedText type="smallBold" style={{ color: theme.priceUp }}>
          Reset local data
        </ThemedText>
      </Pressable>
      <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
        Illustrative demo data — prices, offers, and store details are sample local data.
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
        Your posts, follows and receipts are saved on this device only for now.
      </ThemedText>
    </Screen>
  );
}

function Count({ value, label }: { value: number; label: string }) {
  return (
    <ThemedText type="smallBold">
      {value}{' '}
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </ThemedText>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <ThemedText type="small" themeColor="textSecondary">
      {text}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  userCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  userInfo: { flex: 1 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.three, marginTop: Spacing.one },
  plus: {
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.one,
  },
  plusHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  listCard: { paddingVertical: 0, gap: 0 },
  settingButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  reset: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: { opacity: 0.6 },
  center: { textAlign: 'center' },
});
