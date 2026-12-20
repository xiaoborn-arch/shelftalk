import { TabStack } from '@/components/tab-stack';

export const unstable_settings = { initialRouteName: 'scan' };

export default function Layout() {
  return <TabStack name="scan" title="Scan" />;
}
