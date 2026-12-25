import { router, type Href } from 'expo-router';
import { Image, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/lib/format';
import type { Promotion } from '@/types/models';

import { StoreBadge } from './badges';

type Props = {
  promo: Promotion;
  /** Store name shown below the subtitle; omit on the store's own page. */
  storeName?: string;
  /** Omit to render a static, non-navigable offer card. */
  href?: Href;
  style?: StyleProp<ViewStyle>;
};

/**
 * Bright, two-part "Official Flyer" promo card:
 * unwashed photo (or branded monogram block) on top, clean readable details below.
 */
export function PromoCard({ promo, storeName, href, style }: Props) {
  const theme = useTheme();
  const q = useQueries();
  const store = q.getStore(promo.storeId);
  const productImage = promo.productId ? q.getProduct(promo.productId)?.image : undefined;
  const monogram = store?.monogram ?? initials(storeName ?? store?.name ?? 'ST');

  const content = (
    <>
      <View style={[styles.media, { backgroundColor: promo.color }]}>
        {productImage ? (
          <Image
            source={productImage}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            style={styles.mediaImage}
          />
        ) : (
          <View style={styles.monogramWrap}>
            <View style={styles.monogramCircle}>
              <ThemedText type="subtitle" style={styles.monogramText}>
                {monogram}
              </ThemedText>
            </View>
          </View>
        )}

        <View style={styles.cornerPill}>
          <ThemedText type="caption" style={styles.cornerPillText}>
            Official Flyer
          </ThemedText>
        </View>
      </View>

      <View style={[styles.body, { backgroundColor: theme.card }]}>
        <ThemedText type="heading" numberOfLines={1}>
          {promo.headline}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          {promo.detail}
        </ThemedText>
        {storeName ? (
          <View style={styles.storeRow}>
            {store ? <StoreBadge store={store} size={18} shape="circle" /> : null}
            <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={styles.flex}>
              {storeName}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </>
  );

  const cardStyle = [
    styles.card,
    { backgroundColor: theme.card, borderColor: theme.border },
    style,
  ];

  if (!href) {
    return <View style={cardStyle}>{content}</View>;
  }

  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="link"
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  pressed: { opacity: 0.85 },
  media: {
    height: 120,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  monogramWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
  },
  cornerPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#1E9E5A',
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
  },
  cornerPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '700',
  },
  body: {
    padding: Spacing.three,
    gap: 3,
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  flex: { flex: 1 },
});
