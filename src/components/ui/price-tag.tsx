import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import type { PriceTrend } from '@/types/models';

type Props = {
  price: number;
  trend?: PriceTrend;
};

/** A price with an optional up / down / no-change arrow. Price drops are green. */
export function PriceTag({ price, trend }: Props) {
  const theme = useTheme();
  const color =
    trend === 'down' ? theme.priceDown : trend === 'up' ? theme.priceUp : theme.priceFlat;

  return (
    <View style={styles.row}>
      <ThemedText type="price">{formatPrice(price)}</ThemedText>
      {trend ? (
        <SymbolView
          name={
            trend === 'down'
              ? { ios: 'arrow.down', android: 'arrow_downward' }
              : trend === 'up'
                ? { ios: 'arrow.up', android: 'arrow_upward' }
                : { ios: 'minus', android: 'remove' }
          }
          size={14}
          tintColor={color}
          accessibilityLabel={trend === 'flat' ? 'No change' : `Price ${trend}`}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
});
