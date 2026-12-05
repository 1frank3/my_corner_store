import { useState } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  prefix?: string;
}

export function FormField({
  label,
  error,
  hint,
  prefix,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View style={styles.wrapper}>
      <Text style={[typography.caption, { color: colors.inkSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          {
            minHeight: sizes.inputHeight,
            backgroundColor: colors.surface,
            borderWidth: focused || Boolean(error) ? 1.5 : sizes.borderWidth,
            borderColor: error
              ? colors.danger
              : focused
                ? colors.accent
                : colors.borderStrong,
            borderRadius: radius.md,
            paddingHorizontal: spacing.sm,
          },
        ]}
      >
        {prefix ? (
          <Text
            style={[
              typography.bodyMedium,
              typography.tabularNumbers,
              { color: colors.inkSecondary, marginRight: spacing.xs },
            ]}
          >
            {prefix}
          </Text>
        ) : null}
        <TextInput
          placeholderTextColor={colors.inkMuted}
          style={[
            styles.input,
            typography.body,
            { color: colors.ink, paddingVertical: spacing.xs },
            style,
          ]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text>
      ) : hint ? (
        <Text style={[typography.caption, { color: colors.inkMuted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
  },
});
