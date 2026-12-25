import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { MAX_POST_LENGTH, createPost } from '@/lib/queries';

import { StoreBadge } from './badges';
import { Composer } from './composer';

type Props = {
  /** Post about this store. Without it, the user picks a store from a searchable sheet. */
  storeId?: string;
};

/** "Share a price or tip" box with a compact searchable bottom-sheet store picker. */
export function PostComposer({ storeId }: Props) {
  const theme = useTheme();
  const q = useQueries();
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const target = storeId ?? picked;
  const selectedStore = picked ? q.getStore(picked) : undefined;

  const followed = new Set(q.getCurrentUser().followedStoreIds);
  const query = search.trim().toLowerCase();
  const choices = [...q.allStores()]
    .filter((s) => {
      if (!query) return true;
      const categoryLabel = s.category === 'Restaurants' ? 'dining' : s.category.toLowerCase();
      return (
        s.name.toLowerCase().includes(query) ||
        categoryLabel.includes(query) ||
        s.category.toLowerCase().includes(query) ||
        s.address.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => Number(followed.has(b.id)) - Number(followed.has(a.id)));

  const closeModal = () => {
    setOpen(false);
    setSearch('');
  };

  const selectStore = (id: string) => {
    setPicked(id);
    closeModal();
  };

  const header = storeId ? null : (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Select store"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.selector,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          pressed && styles.pressed,
        ]}>
        {selectedStore ? (
          <StoreBadge store={selectedStore} size={28} shape="circle" />
        ) : (
          <SymbolView
            name={{ ios: 'storefront', android: 'storefront' }}
            size={18}
            tintColor={theme.textSecondary}
          />
        )}
        <ThemedText
          type="smallBold"
          numberOfLines={1}
          style={[
            styles.flex,
            !selectedStore && { color: theme.textSecondary, fontWeight: '500' },
          ]}>
          {selectedStore ? selectedStore.name : 'Which store?'}
        </ThemedText>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'keyboard_arrow_down' }}
          size={18}
          tintColor={theme.textSecondary}
        />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={closeModal}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalRoot}>
          <Pressable
            style={styles.backdrop}
            accessibilityRole="button"
            accessibilityLabel="Close store picker"
            onPress={closeModal}
          />
          <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
            <View style={styles.sheetHeader}>
              <ThemedText type="heading">Choose a store</ThemedText>
              <Pressable
                onPress={closeModal}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close">
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'close' }}
                  size={22}
                  tintColor={theme.textSecondary}
                />
              </Pressable>
            </View>

            <View style={[styles.searchBox, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView
                name={{ ios: 'magnifyingglass', android: 'search' }}
                size={18}
                tintColor={theme.textSecondary}
              />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search stores"
                placeholderTextColor={theme.textSecondary}
                style={[styles.searchInput, { color: theme.text }]}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
              />
              {search ? (
                <Pressable
                  onPress={() => setSearch('')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search">
                  <SymbolView
                    name={{ ios: 'xmark.circle.fill', android: 'cancel' }}
                    size={18}
                    tintColor={theme.textSecondary}
                  />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetList}>
              {choices.length ? (
                choices.map((s, i) => {
                  const active = picked === s.id;
                  const categoryLabel = s.category === 'Restaurants' ? 'Dining' : s.category;
                  return (
                    <Pressable
                      key={s.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => selectStore(s.id)}
                      style={({ pressed }) => [
                        styles.storeOption,
                        i > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
                        pressed && styles.pressed,
                      ]}>
                      <StoreBadge store={s} size={38} shape="circle" />
                      <View style={styles.flex}>
                        <ThemedText type="heading" numberOfLines={1}>
                          {s.name}
                        </ThemedText>
                        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                          {categoryLabel} · {s.distanceKm.toFixed(1)} km
                          {followed.has(s.id) ? ' · Following' : ''}
                        </ThemedText>
                      </View>
                      {active ? (
                        <SymbolView
                          name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
                          size={20}
                          tintColor={theme.primary}
                        />
                      ) : null}
                    </Pressable>
                  );
                })
              ) : (
                <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
                  No stores match “{search.trim()}”.
                </ThemedText>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );

  return (
    <Composer
      header={header}
      placeholder="Share a price or tip with other shoppers"
      submitLabel="Post"
      maxLength={MAX_POST_LENGTH}
      canSubmit={!!target}
      onSubmit={(text) => {
        if (!target || !createPost(target, text)) return false;
        if (!storeId) setPicked(undefined);
        return true;
      }}
    />
  );
}

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    minHeight: 44,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1, minWidth: 0 },
  pressed: { opacity: 0.7 },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    maxHeight: '78%',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 16 },
  sheetList: { paddingBottom: Spacing.three },
  storeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: Spacing.four,
  },
});
