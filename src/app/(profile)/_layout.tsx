import { TabStack } from '@/components/tab-stack';

export const unstable_settings = { initialRouteName: 'profile' };

export default function Layout() {
  return <TabStack name="profile" title="Profile" />;
}
