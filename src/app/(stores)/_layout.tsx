import { TabStack } from '@/components/tab-stack';

export const unstable_settings = { initialRouteName: 'stores' };

export default function Layout() {
  return <TabStack name="stores" title="Stores" />;
}
