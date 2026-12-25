import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import { submitReceipt } from '@/lib/queries';
import type { Product, ReceiptItem } from '@/types/models';

/** New receipt form: store, optional photo, then the prices paid. */
export default function NewReceiptScreen() {
  const { storeId: initialStoreId, productId: focusProductId } = useLocalSearchParams<{
    storeId?: string;
    productId?: string;
  }>();
  return (
    <NewReceiptForm
      key={`${initialStoreId ?? ''}|${focusProductId ?? ''}`}
      initialStoreId={initialStoreId}
      focusProductId={focusProductId}
    />
  );
}

function NewReceiptForm({
  initialStoreId,
  focusProductId,
}: {
  initialStoreId?: string;
  focusProductId?: string;
}) {
  const theme = useTheme();
  const q = useQueries();
  const [storeId, setStoreId] = useState<string | undefined>(() =>
    initialStoreId && q.getStore(initialStoreId) ? initialStoreId : undefined,
  );
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  /** Typed price per product id, for the chosen store. */
  const [prices, setPrices] = useState<Record<string, string>>({});

  const store = storeId ? q.getStore(storeId) : undefined;
  const rawProducts = storeId ? q.productsAtStore(storeId) : [];
  const products =
    focusProductId && rawProducts.some((p) => p.id === focusProductId)
      ? [
          ...rawProducts.filter((p) => p.id === focusProductId),
          ...rawProducts.filter((p) => p.id !== focusProductId),
        ]
      : rawProducts;

  const entries = products
    .map((product) => {
      const text = prices[product.id]?.trim() ?? '';
      const value = text ? q.parsePrice(text) : undefined;
      return { product, text, value };
    })
    .filter((e) => e.text);
  const items: ReceiptItem[] = entries
    .filter((e): e is typeof e & { value: number } => e.value !== undefined)
    .map((e) => ({ productId: e.product.id, price: e.value }));
  const invalidCount = entries.length - items.length;
  const canSubmit = !!storeId && items.length > 0 && invalidCount === 0;

  const pickStore = (id: string) => {
    if (id === storeId) return;
    setStoreId(id);
    setPrices({});
  };

  const getPhoto = async (source: 'camera' | 'library') => {
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Camera access needed', 'Allow camera access in Settings to snap receipts.');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri);
    } catch {
      Alert.alert('Could not open the camera', 'Try choosing a photo from your library instead.');
    }
  };

  const submit = () => {
    if (!storeId || !canSubmit) return;
    const receipt = submitReceipt({ storeId, items, photoUri });
    if (!receipt) return;
    router.replace({ pathname: '/(scan)/receipt/[id]', params: { id: receipt.id, created: '1' } });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'New receipt' }} />

      {/* 1. Store */}
      <SectionHeader title="1. Store" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.scroller}
        contentContainerStyle={styles.pills}>
        {q.allStores().map((s) => (
          <Pill key={s.id} label={s.name} selected={s.id === storeId} onPress={() => pickStore(s.id)} />
        ))}
      </ScrollView>

      {/* 2. Photo */}
      <SectionHeader title="2. Receipt photo (optional)" />
      {photoUri ? (
        <Card style={styles.photoCard}>
          <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" accessibilityLabel="Receipt photo" />
          <Pressable onPress={() => setPhotoUri(undefined)} hitSlop={8} accessibilityRole="button">
            <ThemedText type="smallBold" style={{ color: theme.priceUp }}>
              Remove photo
            </ThemedText>
          </Pressable>
        </Card>
      ) : (
        <View style={styles.photoButtons}>
          {Platform.OS !== 'web' ? (
            <SecondaryButton label="Take photo" onPress={() => getPhoto('camera')} />
          ) : null}
          <SecondaryButton label="Choose photo" onPress={() => getPhoto('library')} />
        </View>
      )}

      {/* 3. Prices */}
      <SectionHeader title="3. What you paid" />
      {store ? (
        <>
          <ThemedText type="caption" themeColor="textSecondary">
            Enter prices for the items on your receipt at {store.name}. Leave the rest empty.
          </ThemedText>
          <Card style={styles.listCard}>
            {products.map((product, i) => (
              <PriceInputRow
                key={product.id}
                product={product}
                storeId={store.id}
                value={prices[product.id] ?? ''}
                onChange={(text) => setPrices((p) => ({ ...p, [product.id]: text }))}
                autoFocus={product.id === focusProductId}
                divider={i > 0}
              />
            ))}
          </Card>
        </>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          Choose a store first.
        </ThemedText>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSubmit }}
        disabled={!canSubmit}
        onPress={submit}
        style={({ pressed }) => [
          styles.submit,
          { backgroundColor: canSubmit ? theme.primary : theme.backgroundSelected },
          pressed && styles.pressed,
        ]}>
        <ThemedText type="heading" style={{ color: canSubmit ? theme.onPrimary : theme.textSecondary }}>
          {items.length ? `Share ${items.length} ${items.length === 1 ? 'price' : 'prices'}` : 'Share prices'}
        </ThemedText>
      </Pressable>
      {invalidCount ? (
        <ThemedText type="caption" style={[styles.center, { color: theme.priceUp }]}>
          Fix {invalidCount === 1 ? 'the price' : `${invalidCount} prices`} marked in red first.
        </ThemedText>
      ) : null}
    </Screen>
  );
}

function PriceInputRow({
  product,
  storeId,
  value,
  onChange,
  autoFocus = false,
  divider,
}: {
  product: Product;
  storeId: string;
  value: string;
  onChange: (text: string) => void;
  autoFocus?: boolean;
  divider: boolean;
}) {
  const theme = useTheme();
  const q = useQueries();
  const current = q.latestPrice(product.id, storeId)?.price;
  const parsed = value.trim() ? q.parsePrice(value) : undefined;
  const invalid = value.trim().length > 0 && parsed === undefined;
  const unusual = parsed !== undefined && q.isUnusualPrice(product.id, storeId, parsed);

  return (
    <View
      style={[styles.inputRow, divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }]}>
      <View style={styles.flex}>
        <ThemedText type="heading" numberOfLines={1}>
          {product.name}
        </ThemedText>
        <ThemedText
          type="caption"
          style={{ color: invalid ? theme.priceUp : unusual ? theme.sponsored : theme.textSecondary }}>
          {invalid
            ? 'Enter a price like 3.49'
            : unusual && current !== undefined
              ? `Usually ${formatPrice(current)}. Double-check this one.`
              : `${product.unit}${current !== undefined ? ` · now ${formatPrice(current)}` : ''}`}
        </ThemedText>
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={current !== undefined ? current.toFixed(2) : '0.00'}
        placeholderTextColor={theme.textSecondary}
        keyboardType="decimal-pad"
        returnKeyType="done"
        maxLength={8}
        autoFocus={autoFocus}
        accessibilityLabel={`Price paid for ${product.name}`}
        style={[
          styles.priceInput,
          {
            color: theme.text,
            backgroundColor: theme.backgroundElement,
            borderColor: invalid ? theme.priceUp : 'transparent',
          },
        ]}
      />
    </View>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondary,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <ThemedText type="smallBold">{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroller: { marginHorizontal: -Spacing.three },
  pills: { paddingHorizontal: Spacing.three, gap: Spacing.two },
  photoButtons: { flexDirection: 'row', gap: Spacing.two },
  secondary: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
  },
  photoCard: { alignItems: 'center' },
  photo: { width: '100%', height: 220, borderRadius: Radius.md },
  listCard: { paddingVertical: 0, gap: 0 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  flex: { flex: 1 },
  priceInput: {
    width: 92,
    height: 40,
    borderRadius: Radius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    fontSize: 16,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  submit: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    marginTop: Spacing.two,
  },
  pressed: { opacity: 0.8 },
  center: { textAlign: 'center' },
});
