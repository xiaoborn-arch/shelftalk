import { Stack, router, useLocalSearchParams } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { StoreBadge } from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';
import { PostCard } from '@/components/ui/post-card';
import { PostComposer } from '@/components/ui/post-composer';
import { ProductRow } from '@/components/ui/product-row';
import { PromoCard } from '@/components/ui/promo-card';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice, formatShortDate } from '@/lib/format';
import { toggleFollowStore } from '@/lib/queries';
import type { Store } from '@/types/models';

type Tab = 'store' | 'prices' | 'discussion';

const TABS = [
  { value: 'store', label: 'Store' },
  { value: 'prices', label: 'Prices' },
  { value: 'discussion', label: 'Discussion' },
] as const satisfies readonly { value: Tab; label: string }[];

/** Store page, shared by every tab's stack (see src/app/(group)/store/[id].tsx). */
export default function StoreScreen() {
  const { id, tab: initialTab } = useLocalSearchParams<{ id: string; tab?: Tab }>();
  const q = useQueries();
  const store = q.getStore(id);
  const [tab, setTab] = useState<Tab>(
    initialTab && TABS.some((t) => t.value === initialTab) ? initialTab : 'store',
  );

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
  const q = useQueries();
  const following = q.isFollowingStore(store.id);

  const openInMaps = () => {
    const query = encodeURIComponent(`${store.name}, ${store.address}`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  const openFlyer = () => {
    if (!store.flyerUrl) return;
    Linking.openURL(store.flyerUrl).catch(() => {});
  };

  return (
    <Card>
      <View style={styles.nameRow}>
        <StoreBadge store={store} size={44} />
        <View style={styles.headerMeta}>
          <View style={styles.titleRow}>
            <ThemedText type="subtitle" style={styles.name} numberOfLines={1}>
              {store.name}
            </ThemedText>
            {store.verified ? (
              <SymbolView
                name={{ ios: 'checkmark.seal.fill', android: 'verified' }}
                size={18}
                tintColor={theme.primary}
                accessibilityLabel="Verified store"
              />
            ) : null}
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {store.category === 'Restaurants' ? 'Dining' : store.category} · {store.distanceKm.toFixed(1)} km away
          </ThemedText>
        </View>
        <Pill
          label={following ? 'Following' : 'Follow'}
          selected={following}
          onPress={() => toggleFollowStore(store.id)}
        />
      </View>
      <InfoLine icon={{ ios: 'mappin.and.ellipse', android: 'location_on' }} text={store.address} />
      <InfoLine icon={{ ios: 'clock', android: 'schedule' }} text={store.hours} />
      <View style={styles.linkRow}>
        <Pressable
          accessibilityRole="link"
          onPress={openInMaps}
          style={({ pressed }) => [
            styles.secondaryAction,
            { backgroundColor: theme.backgroundElement },
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: 'arrow.up.right.square', android: 'open_in_new' }}
            size={15}
            tintColor={theme.primary}
          />
          <ThemedText type="caption" themeColor="primary" style={styles.actionLabel}>
            Open in Maps
          </ThemedText>
        </Pressable>
        {store.flyerUrl ? (
          <Pressable
            accessibilityRole="link"
            onPress={openFlyer}
            style={({ pressed }) => [
              styles.secondaryAction,
              { backgroundColor: theme.backgroundElement },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={{ ios: 'newspaper', android: 'newspaper' }}
              size={15}
              tintColor={theme.primary}
            />
            <ThemedText type="caption" themeColor="primary" style={styles.actionLabel}>
              View Weekly Flyer
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({ pathname: '/(scan)/new-receipt', params: { storeId: store.id } })
        }
        style={({ pressed }) => [
          styles.updateButton,
          { backgroundColor: theme.primarySoft },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'doc.viewfinder', android: 'document_scanner' }}
          size={18}
          tintColor={theme.primary}
        />
        <ThemedText type="smallBold" themeColor="primary">
          Update price
        </ThemedText>
      </Pressable>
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
  const { productHref } = useDetailLinks();
  const q = useQueries();
  const offers = q.storeOffers(store.id);
  const onSale = q.onSaleAtStore(store.id);
  const fresh = q.newlyCollectedAtStore(store.id);

  return (
    <>
      <SectionHeader title="Store offers" />
      {offers.length ? (
        offers.map((promo) => (
          <PromoCard
            key={promo.id}
            promo={promo}
            href={promo.productId ? productHref(promo.productId, store.id) : undefined}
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
              source={item.source}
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
              source={item.source}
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
  const q = useQueries();
  const prices = q.latestPricesAtStore(store.id);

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
              source={p.source}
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
  const q = useQueries();
  const posts = q.postsForStore(store.id);
  return (
    <>
      <PostComposer storeId={store.id} />
      {posts.length ? (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      ) : (
        <Empty text="No one has posted about this store yet." />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerMeta: { flex: 1, minWidth: 0, gap: Spacing.half },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  name: { flexShrink: 1 },
  linkRow: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.one },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
  },
  actionLabel: { fontWeight: '600' },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    marginTop: Spacing.one,
  },
  pressed: { opacity: 0.75 },
  listCard: { paddingVertical: 0, gap: 0 },
});
