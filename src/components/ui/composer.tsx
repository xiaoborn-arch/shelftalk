import {
  useImperativeHandle,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type Ref,
} from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ComposerHandle = { focus: () => void };

type Props = {
  placeholder: string;
  submitLabel: string;
  maxLength: number;
  /** Return true when the text was accepted, so the box clears. */
  onSubmit: (text: string) => boolean;
  /** Shown above the input, e.g. a store picker or "Replying to…". */
  header?: ReactNode;
  /** Extra condition for enabling the button, e.g. a store is chosen. */
  canSubmit?: boolean;
  autoFocus?: boolean;
  ref?: Ref<ComposerHandle>;
};

/** A multiline text box with a character count and a submit button. */
export function Composer({
  placeholder,
  submitLabel,
  maxLength,
  onSubmit,
  header,
  canSubmit = true,
  autoFocus = false,
  ref,
}: Props) {
  const theme = useTheme();
  const [text, setText] = useState('');
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }), []);

  const enabled = canSubmit && text.trim().length > 0;
  const nearLimit = text.length > maxLength * 0.8;

  const submit = () => {
    if (enabled && onSubmit(text)) {
      setText('');
      input.current?.blur();
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      {header}
      <TextInput
        ref={input}
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        multiline
        maxLength={maxLength}
        autoFocus={autoFocus}
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
        accessibilityLabel={placeholder}
      />
      <View style={styles.footer}>
        <ThemedText type="caption" themeColor="textSecondary">
          {nearLimit ? `${maxLength - text.length} characters left` : ''}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !enabled }}
          disabled={!enabled}
          onPress={submit}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: enabled ? theme.primary : theme.backgroundSelected },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="smallBold" style={{ color: enabled ? theme.onPrimary : theme.textSecondary }}>
            {submitLabel}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    minHeight: 72,
    maxHeight: 160,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
  pressed: { opacity: 0.7 },
});
