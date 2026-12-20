import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { initials } from '@/lib/format';

type Props = {
  name: string;
  color: string;
  size?: number;
};

export function Avatar({ name, color, size = 36 }: Props) {
  return (
    <View
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <ThemedText type="smallBold" style={[styles.text, { fontSize: size * 0.38 }]}>
        {initials(name)}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { color: '#FFFFFF' },
});
