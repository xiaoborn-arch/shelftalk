import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import type { Promotion } from '@/types/models';

type Props = {
  promo: Promotion;
  /** Store name shown at the bottom; omit on the store's own page. */
  storeName?: string;
  href: Href;
  style?: StyleProp<ViewStyle>;
};

/** A colored "Sponsored" promotion card. */
export function PromoCard({ promo, storeName, href, style }: Props) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        style={({ pressed }) => [
          styles.promo,
          { backgroundColor: promo.color, opacity: pressed ? 0.85 : 1 },
          style,
        ]}>
        <View style={styles.sponsoredBadge}>
          <ThemedText type="caption" style={styles.white}>
            Sponsored
          </ThemedText>
        </View>
        <ThemedText type="subtitle" style={styles.white}>
          {promo.headline}
        </ThemedText>
        <ThemedText type="small" style={styles.white}>
          {promo.detail}
        </ThemedText>
        {storeName ? (
          <ThemedText type="caption" style={styles.storeName}>
            {storeName}
          </ThemedText>
        ) : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  promo: {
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
  white: { color: '#FFFFFF' },
  storeName: { color: 'rgba(255,255,255,0.8)', marginTop: 'auto' },
});
