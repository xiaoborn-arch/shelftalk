import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction } from '@/lib/confirm';
import { timeAgo } from '@/lib/format';
import { DISPUTED_FLAGS, deletePost, toggleFlag, toggleUpvote } from '@/lib/queries';
import type { Post } from '@/types/models';

import { Avatar } from './avatar';
import { SourceBadge } from './badges';
import { Card } from './card';

type Props = {
  post: Post;
  /** Show the Upvote / Reply / Flag buttons. Off for compact lists like Home. */
  showActions?: boolean;
  /** Tapping the post opens its page. Off on the post's own page. */
  linkToPost?: boolean;
  /** Called by Reply instead of opening the post page (used on the post page). */
  onReply?: () => void;
  /** Called after the user deletes their own post. */
  onDeleted?: () => void;
};

export function PostCard({ post, showActions = true, linkToPost = true, onReply, onDeleted }: Props) {
  const theme = useTheme();
  const q = useQueries();
  const { postHref } = useDetailLinks();
  const user = q.getUser(post.userId);
  const store = q.getStore(post.storeId);
  const replyCount = q.countReplies(post.replies);
  const mine = q.isMine(post);
  const upvoted = q.isUpvoted(post.id);
  const flagged = q.isFlagged(post.id);
  const disputed = post.flags >= DISPUTED_FLAGS;

  const body = (
    <>
      <View style={styles.header}>
        <Avatar name={user?.name ?? '?'} color={user?.avatarColor ?? '#888'} />
        <View style={styles.headerText}>
          <ThemedText type="smallBold">{mine ? 'You' : (user?.name ?? 'Unknown')}</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {store?.name ?? 'Unknown store'} · {timeAgo(post.createdAt)}
          </ThemedText>
        </View>
        <View style={styles.badges}>
          {disputed ? (
            <View style={[styles.disputed, { backgroundColor: theme.sponsoredSoft }]}>
              <ThemedText type="caption" style={{ color: theme.sponsored }}>
                Disputed
              </ThemedText>
            </View>
          ) : (
            <SourceBadge source="community" />
          )}
        </View>
      </View>
      <ThemedText>{post.text}</ThemedText>
      {disputed ? (
        <ThemedText type="caption" themeColor="textSecondary">
          {post.flags} shoppers say this may be wrong. Check before you go.
        </ThemedText>
      ) : null}
    </>
  );

  return (
    <Card>
      {linkToPost ? (
        <Pressable
          accessibilityRole="link"
          accessibilityHint="Opens the post and its replies"
          onPress={() => router.push(postHref(post.id))}
          style={({ pressed }) => [styles.body, pressed && styles.pressed]}>
          {body}
        </Pressable>
      ) : (
        <View style={styles.body}>{body}</View>
      )}

      {showActions ? (
        <View style={styles.actions}>
          <Action
            icon={upvoted ? { ios: 'arrow.up.circle.fill', android: 'arrow_circle_up' } : { ios: 'arrow.up.circle', android: 'arrow_circle_up' }}
            label={`${post.upvotes}`}
            a11y={upvoted ? 'Remove upvote' : 'Upvote'}
            active={upvoted}
            onPress={() => toggleUpvote(post.id)}
          />
          <Action
            icon={{ ios: 'bubble.left', android: 'chat_bubble' }}
            label={`${replyCount}`}
            a11y="Reply"
            onPress={onReply ?? (() => router.push(postHref(post.id, true)))}
          />
          {mine ? (
            <Action
              icon={{ ios: 'trash', android: 'delete' }}
              label="Delete"
              a11y="Delete your post"
              onPress={() =>
                confirmAction('Delete post?', 'This removes your post and its replies.', 'Delete', () => {
                  deletePost(post.id);
                  onDeleted?.();
                })
              }
            />
          ) : (
            <Action
              icon={flagged ? { ios: 'flag.fill', android: 'flag' } : { ios: 'flag', android: 'flag' }}
              label={flagged ? 'Flagged' : 'Flag'}
              a11y={flagged ? 'Remove your flag' : 'Flag as wrong'}
              active={flagged}
              activeColor={theme.sponsored}
              onPress={() => toggleFlag(post.id)}
            />
          )}
        </View>
      ) : (
        <ThemedText type="caption" themeColor="textSecondary">
          {post.upvotes} upvotes · {replyCount} replies
        </ThemedText>
      )}
    </Card>
  );
}

type ActionProps = {
  icon: SymbolViewProps['name'];
  label: string;
  a11y: string;
  onPress: () => void;
  active?: boolean;
  activeColor?: string;
};

export function Action({ icon, label, a11y, onPress, active = false, activeColor }: ActionProps) {
  const theme = useTheme();
  const color = active ? (activeColor ?? theme.primary) : theme.textSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      <SymbolView name={icon} size={18} tintColor={color} />
      <ThemedText type="smallBold" style={{ color }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { gap: Spacing.two },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerText: { flex: 1 },
  badges: { flexShrink: 0, alignItems: 'flex-end' },
  disputed: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  actions: { flexDirection: 'row', gap: Spacing.four, marginTop: Spacing.one },
  action: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  pressed: { opacity: 0.6 },
});
