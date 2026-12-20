import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PriceTrend } from '@/types/models';

import { PriceTag } from './price-tag';

type Props = {
  title: string;
  subtitle?: string;
  price?: number;
  trend?: PriceTrend;
  /** Small line under the price, e.g. "$3.79 at Value Foods". */
  priceCaption?: string;
  /** Strike through the price caption (a "was" price). */
  strikeCaption?: boolean;
  /** Small highlighted label next to the title, e.g. "Cheapest" or "−12%". */
  badge?: string;
  href?: Href;
  /** Draw a hairline above the row (every row in a list except the first). */
  divider?: boolean;
};

/** One tappable row in a list Card: title and subtitle on the left, price on the right. */
export function ProductRow({
  title,
  subtitle,
  price,
  trend,
  priceCaption,
  strikeCaption = false,
  badge,
  href,
  divider = false,
}: Props) {
  const theme = useTheme();

  const row = (
    <Pressable
      disabled={!href}
      accessibilityRole={href ? 'link' : undefined}
      style={({ pressed }) => [
        styles.row,
        divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <ThemedText type="heading" style={styles.title} numberOfLines={1}>
            {title}
          </ThemedText>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
              <ThemedText type="caption" themeColor="primary">
                {badge}
              </ThemedText>
            </View>
          ) : null}
        </View>
        {subtitle ? (
          <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {price !== undefined || priceCaption ? (
        <View style={styles.prices}>
          {price !== undefined ? <PriceTag price={price} trend={trend} /> : null}
          {priceCaption ? (
            <ThemedText
              type="caption"
              themeColor="textSecondary"
              style={strikeCaption && styles.strike}>
              {priceCaption}
            </ThemedText>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );

  return href ? (
    <Link href={href} asChild>
      {row}
    </Link>
  ) : (
    row
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  pressed: { opacity: 0.6 },
  info: { flex: 1, gap: Spacing.half },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { flexShrink: 1 },
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  prices: { alignItems: 'flex-end' },
  strike: { textDecorationLine: 'line-through' },
});
