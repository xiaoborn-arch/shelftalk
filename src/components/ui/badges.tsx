import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Image, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/lib/format';
import type { Category, PriceSource, Product, Store } from '@/types/models';

const STORE_COLORS: Record<string, string> = {
  's-freshmart': '#CA8A04',
  's-valuefoods': '#1E9E5A',
  's-greenbasket': '#15803D',
  's-quickfuel': '#DC2626',
  's-petropoint': '#2563EB',
  's-megamart': '#0284C7',
  's-homehub': '#B91C1C',
  's-threadline': '#E11D48',
  's-denimdepot': '#1E40AF',
  's-burgerbarn': '#C2410C',
  's-pizzaplanet': '#D97706',
  's-javajunction': '#78350F',
};

const CATEGORY_FALLBACK_COLORS: Record<Category, string> = {
  Grocery: '#1E9E5A',
  Gas: '#2563EB',
  Retail: '#0F766E',
  Clothing: '#9333EA',
  Restaurants: '#C2410C',
};

type CategoryStyle = {
  icon: SymbolViewProps['name'];
  lightBg: string;
  lightTint: string;
  darkBg: string;
  darkTint: string;
};

const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  Grocery: {
    icon: { ios: 'basket.fill', android: 'shopping_basket' },
    lightBg: '#E3F5EB',
    lightTint: '#15803D',
    darkBg: '#123222',
    darkTint: '#34C77B',
  },
  Gas: {
    icon: { ios: 'fuelpump.fill', android: 'local_gas_station' },
    lightBg: '#DBEAFE',
    lightTint: '#1D4ED8',
    darkBg: '#172554',
    darkTint: '#60A5FA',
  },
  Retail: {
    icon: { ios: 'bag.fill', android: 'shopping_bag' },
    lightBg: '#CCFBF1',
    lightTint: '#0F766E',
    darkBg: '#134E4A',
    darkTint: '#2DD4BF',
  },
  Clothing: {
    icon: { ios: 'tshirt.fill', android: 'checkroom' },
    lightBg: '#F3E8FF',
    lightTint: '#7E22CE',
    darkBg: '#3B0764',
    darkTint: '#C084FC',
  },
  Restaurants: {
    icon: { ios: 'fork.knife', android: 'restaurant' },
    lightBg: '#FFEDD5',
    lightTint: '#C2410C',
    darkBg: '#431407',
    darkTint: '#FB923C',
  },
};

export function StoreBadge({
  store,
  size = 40,
  shape = 'rounded',
}: {
  store: Pick<Store, 'id' | 'name' | 'category'> & { monogram?: string };
  size?: number;
  shape?: 'rounded' | 'circle';
}) {
  const bg = STORE_COLORS[store.id] ?? CATEGORY_FALLBACK_COLORS[store.category];
  const radius = shape === 'circle' ? size / 2 : Math.round(size * 0.28);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: bg,
        },
      ]}>
      <ThemedText
        type="smallBold"
        style={[
          styles.initials,
          { fontSize: Math.round(size * 0.36), lineHeight: Math.round(size * 0.44) },
        ]}>
        {store.monogram ?? initials(store.name)}
      </ThemedText>
    </View>
  );
}

export function CategoryBadge({
  category,
  size = 38,
}: {
  category: Category;
  size?: number;
}) {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const cfg = CATEGORY_STYLES[category];
  const radius = Math.round(size * 0.28);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: dark ? cfg.darkBg : cfg.lightBg,
        },
      ]}>
      <SymbolView
        name={cfg.icon}
        size={Math.round(size * 0.5)}
        tintColor={dark ? cfg.darkTint : cfg.lightTint}
      />
    </View>
  );
}

export function AllCategoryBadge({ size = 38 }: { size?: number }) {
  const theme = useTheme();
  const radius = Math.round(size * 0.28);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: theme.primarySoft,
        },
      ]}>
      <SymbolView
        name={{ ios: 'square.grid.2x2.fill', android: 'grid_view' }}
        size={Math.round(size * 0.5)}
        tintColor={theme.primary}
      />
    </View>
  );
}

export function ProductThumbnail({
  product,
  size = 38,
}: {
  product: Pick<Product, 'category' | 'name' | 'image'>;
  size?: number;
}) {
  const theme = useTheme();
  if (!product.image) {
    return <CategoryBadge category={product.category} size={size} />;
  }
  const radius = Math.round(size * 0.28);
  return (
    <Image
      source={product.image}
      resizeMode="cover"
      accessibilityLabel={product.name}
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: theme.backgroundElement,
        },
      ]}
    />
  );
}

export function SourceBadge({ source }: { source: PriceSource }) {
  const theme = useTheme();
  const isFlyer = source === 'flyer';
  return (
    <View
      style={[
        styles.sourcePill,
        { backgroundColor: isFlyer ? theme.primarySoft : theme.sponsoredSoft },
      ]}>
      <ThemedText
        type="caption"
        style={[
          styles.sourceText,
          { color: isFlyer ? theme.primary : theme.sponsored },
        ]}>
        {isFlyer ? 'Official Flyer' : 'Community'}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderCurve: 'continuous',
    flexShrink: 0,
    overflow: 'hidden',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  sourcePill: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginTop: 2,
  },
  sourceText: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '600',
  },
});
