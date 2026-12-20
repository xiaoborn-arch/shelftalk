import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useQueries } from '@/hooks/use-queries';
import { MAX_POST_LENGTH, createPost } from '@/lib/queries';

import { Composer } from './composer';
import { Pill } from './pill';

type Props = {
  /** Post about this store. Without it, the user picks a store first. */
  storeId?: string;
};

/** "Share a price or tip" box. Followed stores are listed first in the picker. */
export function PostComposer({ storeId }: Props) {
  const q = useQueries();
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const target = storeId ?? picked;

  const followed = new Set(q.getCurrentUser().followedStoreIds);
  const choices = [...q.allStores()].sort(
    (a, b) => Number(followed.has(b.id)) - Number(followed.has(a.id)),
  );

  const header = storeId ? null : (
    <>
      <ThemedText type="smallBold">Which store?</ThemedText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.scroller}
        contentContainerStyle={styles.pills}>
        {choices.map((s) => (
          <Pill key={s.id} label={s.name} selected={picked === s.id} onPress={() => setPicked(s.id)} />
        ))}
      </ScrollView>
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
  scroller: { marginHorizontal: -Spacing.three },
  pills: { paddingHorizontal: Spacing.three, gap: Spacing.two },
});
