import { Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { PostCard } from '@/components/ui/post-card';
import { ProductRow } from '@/components/ui/product-row';
import { PromoCard } from '@/components/ui/promo-card';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice, formatShortDate } from '@/lib/format';
import {
  getStore,
  latestPricesAtStore,
  newlyCollectedAtStore,
  onSaleAtStore,
  postsForStore,
  storeOffers,
} from '@/lib/queries';
import type { Store } from '@/types/models';

type Tab = 'store' | 'prices' | 'discussion';

const TABS = [
  { value: 'store', label: 'Store' },
  { value: 'prices', label: 'Prices' },
  { value: 'discussion', label: 'Discussion' },
] as const satisfies readonly { value: Tab; label: string }[];

/** Store page, shared by the Home and Stores stacks (see src/app/(home|stores)/store/[id].tsx). */
export default function StoreScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = getStore(id);
  const [tab, setTab] = useState<Tab>('store');

  if (!store) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Not found' }} />
        <ThemedText themeColor="textSecondary">This store could not be found.</ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: store.name }} />
      <StoreHeader store={store} />
      <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      {tab === 'store' ? <StoreTab store={store} /> : null}
      {tab === 'prices' ? <PricesTab store={store} /> : null}
      {tab === 'discussion' ? <DiscussionTab store={store} /> : null}
    </Screen>
  );
}

function StoreHeader({ store }: { store: Store }) {
  const theme = useTheme();
  return (
    <Card>
      <View style={styles.nameRow}>
        <ThemedText type="subtitle" style={styles.name}>
          {store.name}
        </ThemedText>
        {store.verified ? (
          <SymbolView
            name={{ ios: 'checkmark.seal.fill', android: 'verified' }}
            size={20}
            tintColor={theme.primary}
            accessibilityLabel="Verified store"
          />
        ) : null}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {store.category} · {store.distanceMiles.toFixed(1)} mi away
      </ThemedText>
      <InfoLine icon={{ ios: 'mappin.and.ellipse', android: 'location_on' }} text={store.address} />
      <InfoLine icon={{ ios: 'clock', android: 'schedule' }} text={store.hours} />
    </Card>
  );
}

function InfoLine({ icon, text }: { icon: SymbolViewProps['name']; text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.infoLine}>
      <SymbolView name={icon} size={16} tintColor={theme.textSecondary} />
      <ThemedText type="small">{text}</ThemedText>
    </View>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <ThemedText type="small" themeColor="textSecondary">
      {text}
    </ThemedText>
  );
}

function StoreTab({ store }: { store: Store }) {
  const { productHref, storeHref } = useDetailLinks();
  const offers = storeOffers(store.id);
  const onSale = onSaleAtStore(store.id);
  const fresh = newlyCollectedAtStore(store.id);

  return (
    <>
      <SectionHeader title="Store offers" />
      {offers.length ? (
        offers.map((promo) => (
          <PromoCard
            key={promo.id}
            promo={promo}
            href={promo.productId ? productHref(promo.productId, store.id) : storeHref(store.id)}
          />
        ))
      ) : (
        <Empty text="No offers from this store right now." />
      )}

      <SectionHeader title="On sale" />
      {onSale.length ? (
        <Card style={styles.listCard}>
          {onSale.map((item, i) => (
            <ProductRow
              key={item.product.id}
              title={item.product.name}
              subtitle={item.product.unit}
              price={item.price}
              trend="down"
              priceCaption={formatPrice(item.wasPrice)}
              strikeCaption
              badge={`−${Math.round(item.pctOff)}%`}
              href={productHref(item.product.id, store.id)}
              divider={i > 0}
            />
          ))}
        </Card>
      ) : (
        <Empty text="Nothing is below its usual price here right now." />
      )}

      <SectionHeader title="Newly collected" />
      {fresh.length ? (
        <Card style={styles.listCard}>
          {fresh.map((item, i) => (
            <ProductRow
              key={item.product.id}
              title={item.product.name}
              subtitle={`${item.product.unit} · Updated ${formatShortDate(item.date)}`}
              price={item.price}
              trend={item.trend}
              href={productHref(item.product.id, store.id)}
              divider={i > 0}
            />
          ))}
        </Card>
      ) : (
        <Empty text="No new receipts from this store in the last week." />
      )}
    </>
  );
}

function PricesTab({ store }: { store: Store }) {
  const { productHref } = useDetailLinks();
  const prices = latestPricesAtStore(store.id);

  return (
    <>
      <ThemedText type="caption" themeColor="textSecondary">
        Latest prices from shopper receipts. Arrows compare with the price a week ago.
      </ThemedText>
      {prices.length ? (
        <Card style={styles.listCard}>
          {prices.map((p, i) => (
            <ProductRow
              key={p.productId}
              title={p.product.name}
              subtitle={`${p.product.unit} · ${formatShortDate(p.date)}`}
              price={p.price}
              trend={p.trend}
              priceCaption={`was ${formatPrice(p.previousPrice)} last week`}
              href={productHref(p.productId, store.id)}
              divider={i > 0}
            />
          ))}
        </Card>
      ) : (
        <Empty text="No receipts from this store yet." />
      )}
    </>
  );
}

function DiscussionTab({ store }: { store: Store }) {
  const posts = postsForStore(store.id);
  return (
    <>
      <ThemedText type="caption" themeColor="textSecondary">
        Posting and replying are coming soon.
      </ThemedText>
      {posts.length ? (
        posts.map((post) => <PostCard key={post.id} post={post} showActions={false} />)
      ) : (
        <Empty text="No one has posted about this store yet." />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  name: { flexShrink: 1 },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  listCard: { paddingVertical: 0, gap: 0 },
});
