import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PriceSource, PriceTrend } from '@/types/models';

import { SourceBadge } from './badges';
import { PriceTag } from './price-tag';

type Props = {
  title: string;
  subtitle?: string;
  /** Optional icon, thumbnail, or monogram badge rendered on the left of the row. */
  leading?: ReactNode;
  /** Optional source tag ("Official Flyer" vs. "Community") rendered below the subtitle. */
  source?: PriceSource;
  price?: number;
  trend?: PriceTrend;
  /** Small line under the price, e.g. "$3.79 at FreshCo". */
  priceCaption?: string;
  /** Strike through the price caption (a "was" price). */
  strikeCaption?: boolean;
  /** Small highlighted label next to the title, e.g. "Cheapest" or "−12%". */
  badge?: string;
  href?: Href;
  /** Draw a 1px divider above the row (every row in a list except the first). */
  divider?: boolean;
};

/** One tappable row in a list Card: optional badge + title/subtitle on the left, price on the right. */
export function ProductRow({
  title,
  subtitle,
  leading,
  source,
  price,
  trend,
  priceCaption,
  strikeCaption = false,
  badge,
  href,
  divider = false,
}: Props) {
  const theme = useTheme();

  return (
    <Pressable
      disabled={!href}
      onPress={href ? () => router.push(href) : undefined}
      accessibilityRole={href ? 'link' : undefined}
      style={({ pressed }) => [
        styles.row,
        divider && { borderTopWidth: 1, borderTopColor: theme.border },
        pressed && href && styles.pressed,
      ]}>
      {leading}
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
        {source ? <SourceBadge source={source} /> : null}
      </View>
      {price !== undefined || priceCaption ? (
        <View style={styles.prices}>
          {price !== undefined ? <PriceTag price={price} trend={trend} /> : null}
          {priceCaption ? (
            <ThemedText
              type="caption"
              themeColor="textSecondary"
              style={strikeCaption ? styles.strike : undefined}>
              {priceCaption}
            </ThemedText>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  pressed: { opacity: 0.6 },
  info: { flex: 1, minWidth: 0, gap: Spacing.half },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { flexShrink: 1 },
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  prices: { alignItems: 'flex-end', flexShrink: 0 },
  strike: { textDecorationLine: 'line-through' },
});
