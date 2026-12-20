import { useState } from 'react';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PostCard } from '@/components/ui/post-card';
import { PostComposer } from '@/components/ui/post-composer';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useQueries } from '@/hooks/use-queries';
import type { PostFilter } from '@/lib/queries';

const FILTERS = [
  { value: 'all', label: 'All stores' },
  { value: 'following', label: 'Stores I follow' },
] as const satisfies readonly { value: PostFilter; label: string }[];

export default function CommunityScreen() {
  const q = useQueries();
  const [filter, setFilter] = useState<PostFilter>('all');
  const posts = q.allPosts(filter);

  return (
    <Screen>
      <PostComposer />
      <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} />
      {posts.length ? (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          {filter === 'following'
            ? 'No posts about the stores you follow yet. Follow stores from the Stores tab.'
            : 'No posts yet. Share the first price tip!'}
        </ThemedText>
      )}
    </Screen>
  );
}
