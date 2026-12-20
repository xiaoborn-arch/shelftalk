import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  value: string;
  /** Optional color for the value, e.g. a price-up / price-down color. */
  color?: string;
};

/** A small label / value tile, used in the Lowest / Highest / Change row. */
export function Stat({ label, value, color }: Props) {
  const theme = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: theme.backgroundElement }]}>
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={[styles.value, color ? { color } : null]} numberOfLines={2}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    padding: Spacing.two,
    gap: Spacing.half,
  },
  value: { fontVariant: ['tabular-nums'] },
});
