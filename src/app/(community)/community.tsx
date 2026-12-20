import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PostCard } from '@/components/ui/post-card';
import { allPosts } from '@/lib/queries';

export default function CommunityScreen() {
  const posts = allPosts();

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Tips and prices shared by shoppers at every store.
      </ThemedText>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </Screen>
  );
}
