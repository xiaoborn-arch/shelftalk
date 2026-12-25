import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { StoreBadge } from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { ProductRow } from '@/components/ui/product-row';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { formatShortDate } from '@/lib/format';

export default function ScanScreen() {
  const theme = useTheme();
  const q = useQueries();
  const receipts = q.myReceipts();

  return (
    <Screen>
      <Card style={styles.hero}>
        <View style={[styles.iconCircle, { backgroundColor: theme.primarySoft }]}>
          <SymbolView
            name={{ ios: 'doc.viewfinder', android: 'document_scanner' }}
            size={40}
            tintColor={theme.primary}
          />
        </View>
        <ThemedText type="subtitle" style={styles.center}>
          Share a receipt
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          Pick the store, snap the receipt and enter what you paid. Your prices update ShelfTalk
          right away, so everyone nearby sees them.
        </ThemedText>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(scan)/new-receipt')}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: theme.primary },
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: 'plus.circle.fill', android: 'add_circle' }}
            size={20}
            tintColor={theme.onPrimary}
          />
          <ThemedText type="heading" style={{ color: theme.onPrimary }}>
            Add a receipt
          </ThemedText>
        </Pressable>
      </Card>

      <SectionHeader title="Your receipts" />
      {receipts.length ? (
        <Card style={styles.listCard}>
          {receipts.map((receipt, i) => {
            const store = q.getStore(receipt.storeId);
            return (
              <ProductRow
                key={receipt.id}
                title={store?.name ?? 'Store'}
                subtitle={`${receipt.items.length} ${receipt.items.length === 1 ? 'price' : 'prices'} · ${formatShortDate(receipt.date)}`}
                leading={store ? <StoreBadge store={store} /> : undefined}
                price={q.receiptTotal(receipt)}
                href={{ pathname: '/(scan)/receipt/[id]', params: { id: receipt.id } }}
                divider={i > 0}
              />
            );
          })}
        </Card>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          Receipts you share show up here.
        </ThemedText>
      )}

      <Card>
        <View style={styles.privacyRow}>
          <SymbolView
            name={{ ios: 'lock.shield', android: 'shield_lock' }}
            size={22}
            tintColor={theme.primary}
          />
          <ThemedText type="heading">Your privacy</ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Receipt photos stay on your phone. Only the store, items and prices are shared, and they
          are anonymous.
        </ThemedText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: Spacing.five, gap: Spacing.three },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  button: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 50,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Radius.pill,
    marginTop: Spacing.two,
  },
  pressed: { opacity: 0.85 },
  listCard: { paddingVertical: 0, gap: 0 },
  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
