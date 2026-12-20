import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ScanScreen() {
  const theme = useTheme();

  return (
    <Screen>
      <Card style={styles.hero}>
        <View style={[styles.iconCircle, { backgroundColor: theme.primarySoft }]}>
          <SymbolView
            name={{ ios: 'doc.viewfinder', android: 'document_scanner' }}
            size={40}
            tintColor={theme.primary}
          />
        </View>
        <ThemedText type="subtitle" style={styles.center}>
          Scan a receipt
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          ShelfTalk reads the store, items and prices, then you review them and share them as
          verified prices.
        </ThemedText>

        <View
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
          style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText type="heading" themeColor="textSecondary">
            Start scan · Coming in Phase 4
          </ThemedText>
        </View>
      </Card>

      <Card>
        <View style={styles.privacyRow}>
          <SymbolView
            name={{ ios: 'lock.shield', android: 'shield_lock' }}
            size={22}
            tintColor={theme.primary}
          />
          <ThemedText type="heading">Your privacy</ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Card numbers and names are hidden before anything is shared, and posted prices are
          anonymous.
        </ThemedText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: Spacing.five, gap: Spacing.three },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  button: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    marginTop: Spacing.two,
  },
  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
