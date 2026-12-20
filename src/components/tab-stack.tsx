import { Stack } from 'expo-router';

/**
 * The Stack used inside every tab: one large-title root screen. Pushed screens
 * (product/[id], store/[id]) register automatically and set their own title.
 */
export function TabStack({ name, title }: { name: string; title: string }) {
  return (
    <Stack screenOptions={{ headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name={name} options={{ title, headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
