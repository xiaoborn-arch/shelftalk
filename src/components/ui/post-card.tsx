import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { timeAgo } from '@/lib/format';
import { countReplies, getStore, getUser } from '@/lib/queries';
import type { Post } from '@/types/models';

import { Avatar } from './avatar';
import { Card } from './card';

type Props = {
  post: Post;
  /** Show the Upvote / Reply / Flag buttons (not active until Phase 3). */
  showActions?: boolean;
};

export function PostCard({ post, showActions = true }: Props) {
  const user = getUser(post.userId);
  const store = getStore(post.storeId);
  const replyCount = countReplies(post.replies);

  return (
    <Card>
      <View style={styles.header}>
        <Avatar name={user?.name ?? '?'} color={user?.avatarColor ?? '#888'} />
        <View style={styles.headerText}>
          <ThemedText type="smallBold">{user?.name ?? 'Unknown'}</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {store?.name ?? 'Unknown store'} · {timeAgo(post.createdAt)}
          </ThemedText>
        </View>
      </View>

      <ThemedText>{post.text}</ThemedText>

      {showActions ? (
        <View style={styles.actions}>
          <Action icon={{ ios: 'arrow.up.circle', android: 'arrow_circle_up' }} label={`${post.upvotes}`} a11y="Upvote" />
          <Action icon={{ ios: 'bubble.left', android: 'chat_bubble' }} label={`${replyCount}`} a11y="Reply" />
          <Action icon={{ ios: 'flag', android: 'flag' }} label="Flag" a11y="Flag as wrong" />
        </View>
      ) : (
        <ThemedText type="caption" themeColor="textSecondary">
          {post.upvotes} upvotes · {replyCount} replies
        </ThemedText>
      )}
    </Card>
  );
}

function Action({ icon, label, a11y }: { icon: SymbolViewProps['name']; label: string; a11y: string }) {
  const theme = useTheme();
  return (
    // Buttons are visible but inactive until Phase 3.
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      <SymbolView name={icon} size={18} tintColor={theme.textSecondary} />
      <ThemedText type="smallBold" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerText: { flex: 1 },
  actions: { flexDirection: 'row', gap: Spacing.four, marginTop: Spacing.one },
  action: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  pressed: { opacity: 0.6 },
});
