import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import AppTabs from '@/components/app-tabs';
import WelcomeScreen from '@/components/screens/welcome-screen';
import { Colors } from '@/constants/theme';
import { useQueries } from '@/hooks/use-queries';
import { loadLocalData } from '@/lib/queries';

const lightNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.light.primary,
    background: Colors.light.background,
    card: Colors.light.background,
    text: Colors.light.text,
    border: Colors.light.border,
  },
};

const darkNavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.dark.primary,
    background: Colors.dark.background,
    card: Colors.dark.background,
    text: Colors.dark.text,
    border: Colors.dark.border,
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const q = useQueries();

  // Load saved posts, follows and receipts before showing any screen.
  useEffect(() => {
    loadLocalData();
  }, []);

  if (!q.isLocalDataLoaded()) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? darkNavTheme : lightNavTheme}>
      <StatusBar style="auto" />
      {q.isOnboardingComplete() ? <AppTabs /> : <WelcomeScreen />}
    </ThemeProvider>
  );
}
