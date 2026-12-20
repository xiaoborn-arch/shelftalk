import { TabStack } from '@/components/tab-stack';

export const unstable_settings = { initialRouteName: 'community' };

export default function Layout() {
  return <TabStack name="community" title="Community" />;
}
