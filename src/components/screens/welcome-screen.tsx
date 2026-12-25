import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { completeOnboarding } from '@/lib/queries';

/** Lightweight local-only onboarding shown on first launch (persisted in AsyncStorage). */
export default function WelcomeScreen() {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [postalCode, setPostalCode] = useState('');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.hero}>
          <Image
            source={require('../../../assets/images/icon.png')}
            style={styles.logo}
            accessibilityLabel="ShelfTalk logo"
          />
          <ThemedText type="title" style={styles.center}>
            ShelfTalk
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.center}>
            Compare real shelf prices from shoppers nearby.
          </ThemedText>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => completeOnboarding()}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: theme.primary },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="heading" style={{ color: theme.onPrimary }}>
            Continue as Demo User (Alex)
          </ThemedText>
        </Pressable>

        <Card style={styles.formCard}>
          <ThemedText type="heading">Or personalize locally</ThemedText>

          <View style={styles.field}>
            <ThemedText type="smallBold">Name (optional)</ThemedText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="words"
              maxLength={40}
              returnKeyType="next"
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
            />
          </View>

          <View style={styles.field}>
            <ThemedText type="smallBold">Postal / ZIP code (optional)</ThemedText>
            <TextInput
              value={postalCode}
              onChangeText={setPostalCode}
              placeholder="Postal or ZIP code"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="characters"
              maxLength={12}
              returnKeyType="done"
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => completeOnboarding({ name, postalCode })}
            style={({ pressed }) => [
              styles.secondaryButton,
              { backgroundColor: theme.primarySoft },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="heading" themeColor="primary">
              Get Started
            </ThemedText>
          </Pressable>

          <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
            Stored on this device only — works 100% offline with no account required.
          </ThemedText>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.four,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 22,
    borderCurve: 'continuous',
    marginBottom: Spacing.one,
  },
  center: { textAlign: 'center' },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Radius.pill,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    marginTop: Spacing.one,
  },
  pressed: { opacity: 0.8 },
  formCard: { gap: Spacing.three },
  field: { gap: Spacing.one },
  input: {
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
