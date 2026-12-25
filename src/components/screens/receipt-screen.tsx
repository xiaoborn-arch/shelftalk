import { Image } from 'expo-image';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { StoreBadge } from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { ProductRow } from '@/components/ui/product-row';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction } from '@/lib/confirm';
import { formatShortDate } from '@/lib/format';
import { deleteReceipt } from '@/lib/queries';

/** One submitted receipt: its store, photo and the prices it shared. */
export default function ReceiptScreen() {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>();
  const theme = useTheme();
  const q = useQueries();
  const { productHref, storeHref } = useDetailLinks();
  const receipt = q.getReceipt(id);

  if (!receipt) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Receipt' }} />
        <ThemedText themeColor="textSecondary">This receipt was removed.</ThemedText>
      </Screen>
    );
  }

  const store = q.getStore(receipt.storeId);
  const count = receipt.items.length;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Receipt' }} />

      {created === '1' ? (
        <View style={[styles.banner, { backgroundColor: theme.primarySoft }]}>
          <ThemedText type="smallBold" themeColor="primary">
            Thanks! You shared {count} {count === 1 ? 'price' : 'prices'}. They now show on {store?.name ?? 'the store'}’s
            page and in price graphs.
          </ThemedText>
        </View>
      ) : null}

      <Card style={styles.listCard}>
        <ProductRow
          title={store?.name ?? 'Store'}
          subtitle={`${formatShortDate(receipt.date)} · ${count} ${count === 1 ? 'item' : 'items'}`}
          leading={store ? <StoreBadge store={store} /> : undefined}
          price={q.receiptTotal(receipt)}
          priceCaption="total"
          href={store ? storeHref(store.id) : undefined}
        />
      </Card>

      {receipt.photoUri ? (
        <Image
          source={{ uri: receipt.photoUri }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel="Receipt photo"
        />
      ) : null}

      <SectionHeader title="Prices shared" />
      <Card style={styles.listCard}>
        {receipt.items.map((item, i) => {
          const product = q.getProduct(item.productId);
          return (
            <ProductRow
              key={item.productId}
              title={product?.name ?? 'Product'}
              subtitle={product?.unit}
              price={item.price}
              priceCaption="you paid"
              href={productHref(item.productId, receipt.storeId)}
              divider={i > 0}
            />
          );
        })}
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          confirmAction(
            'Remove receipt?',
            'Its prices will no longer count toward store prices.',
            'Remove',
            () => {
              deleteReceipt(receipt.id);
              router.back();
            },
          )
        }
        style={({ pressed }) => [styles.remove, { borderColor: theme.border }, pressed && styles.pressed]}>
        <ThemedText type="smallBold" style={{ color: theme.priceUp }}>
          Remove receipt
        </ThemedText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: Radius.md, padding: Spacing.three },
  listCard: { paddingVertical: 0, gap: 0 },
  photo: { width: '100%', height: 260, borderRadius: Radius.lg },
  remove: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.four,
  },
  pressed: { opacity: 0.6 },
});
