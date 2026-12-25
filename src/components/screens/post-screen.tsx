import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { StoreBadge } from '@/components/ui/badges';
import { Card } from '@/components/ui/card';
import { Composer, type ComposerHandle } from '@/components/ui/composer';
import { Action, PostCard } from '@/components/ui/post-card';
import { ProductRow } from '@/components/ui/product-row';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useDetailLinks } from '@/hooks/use-detail-links';
import { useQueries } from '@/hooks/use-queries';
import { useTheme } from '@/hooks/use-theme';
import { timeAgo } from '@/lib/format';
import { MAX_POST_LENGTH, createReply, toggleUpvote } from '@/lib/queries';
import type { Reply } from '@/types/models';

/** Replies deeper than this are not indented further. */
const MAX_INDENT = 3;

type ReplyTarget = { id: string; name: string };

/** Post page with its reply thread, shared by every tab's stack. */
export default function PostScreen() {
  const { id, reply } = useLocalSearchParams<{ id: string; reply?: string }>();
  const q = useQueries();
  const { storeHref } = useDetailLinks();
  const post = q.getPost(id);
  const composer = useRef<ComposerHandle>(null);
  const [replyTo, setReplyTo] = useState<ReplyTarget | undefined>(undefined);

  if (!post) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Post' }} />
        <ThemedText themeColor="textSecondary">This post was removed or could not be found.</ThemedText>
      </Screen>
    );
  }

  const store = q.getStore(post.storeId);
  const replyCount = q.countReplies(post.replies);

  const startReply = (target?: ReplyTarget) => {
    setReplyTo(target);
    composer.current?.focus();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Post' }} />
      <PostCard
        post={post}
        linkToPost={false}
        onReply={() => startReply(undefined)}
        onDeleted={() => router.back()}
      />

      {store ? (
        <Card style={styles.listCard}>
          <ProductRow
            title={store.name}
            subtitle={`${store.category} · ${store.distanceKm.toFixed(1)} km · ${store.address}`}
            leading={<StoreBadge store={store} size={40} shape="circle" />}
            href={storeHref(store.id)}
          />
        </Card>
      ) : null}

      <Composer
        ref={composer}
        autoFocus={reply === '1'}
        header={
          replyTo ? (
            <ReplyingTo name={replyTo.name} onCancel={() => setReplyTo(undefined)} />
          ) : null
        }
        placeholder={replyTo ? `Reply to ${replyTo.name}` : 'Write a reply'}
        submitLabel="Reply"
        maxLength={MAX_POST_LENGTH}
        onSubmit={(text) => {
          const ok = !!createReply(post.id, text, replyTo?.id);
          if (ok) setReplyTo(undefined);
          return ok;
        }}
      />

      <SectionHeader title={replyCount === 1 ? '1 reply' : `${replyCount} replies`} />
      {post.replies.length ? (
        post.replies.map((r) => <ReplyItem key={r.id} reply={r} depth={0} onReply={startReply} />)
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          No replies yet. Be the first to answer.
        </ThemedText>
      )}
    </Screen>
  );
}

function ReplyingTo({ name, onCancel }: { name: string; onCancel: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.replyingTo, { backgroundColor: theme.primarySoft }]}>
      <ThemedText type="caption" themeColor="primary" style={styles.flex}>
        Replying to {name}
      </ThemedText>
      <Pressable onPress={onCancel} hitSlop={8} accessibilityRole="button" accessibilityLabel="Cancel reply">
        <ThemedText type="caption" themeColor="primary">
          Cancel
        </ThemedText>
      </Pressable>
    </View>
  );
}

function ReplyItem({
  reply,
  depth,
  onReply,
}: {
  reply: Reply;
  depth: number;
  onReply: (target: ReplyTarget) => void;
}) {
  const theme = useTheme();
  const q = useQueries();
  const user = q.getUser(reply.userId);
  const name = q.isMine(reply) ? 'You' : (user?.name ?? 'Unknown');
  const upvoted = q.isUpvoted(reply.id);

  return (
    <View
      style={[
        styles.reply,
        depth > 0 && depth <= MAX_INDENT && [styles.nested, { borderLeftColor: theme.border }],
      ]}>
      <View style={styles.replyHeader}>
        <Avatar name={user?.name ?? '?'} color={user?.avatarColor ?? '#888'} size={28} />
        <ThemedText type="smallBold">{name}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          · {timeAgo(reply.createdAt)}
        </ThemedText>
      </View>
      <ThemedText type="small">{reply.text}</ThemedText>
      <View style={styles.replyActions}>
        <Action
          icon={upvoted ? { ios: 'arrow.up.circle.fill', android: 'arrow_circle_up' } : { ios: 'arrow.up.circle', android: 'arrow_circle_up' }}
          label={`${reply.upvotes}`}
          a11y={upvoted ? 'Remove upvote' : 'Upvote reply'}
          active={upvoted}
          onPress={() => toggleUpvote(reply.id)}
        />
        <Action
          icon={{ ios: 'arrowshape.turn.up.left', android: 'reply' }}
          label="Reply"
          a11y={`Reply to ${name}`}
          onPress={() => onReply({ id: reply.id, name: q.isMine(reply) ? 'yourself' : name })}
        />
      </View>
      {reply.replies.map((child) => (
        <ReplyItem key={child.id} reply={child} depth={depth + 1} onReply={onReply} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  listCard: { paddingVertical: 0, gap: 0 },
  flex: { flex: 1 },
  replyingTo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  reply: { gap: Spacing.one, paddingTop: Spacing.two },
  nested: { marginLeft: Spacing.two, paddingLeft: Spacing.three, borderLeftWidth: 2 },
  replyHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  replyActions: { flexDirection: 'row', gap: Spacing.four, marginTop: Spacing.half },
});
