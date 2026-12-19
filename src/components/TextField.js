import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

/**
 * Text input with label, optional left icon and error message.
 * Password fields (secureTextEntry) get an eye button to show / hide the password.
 */
export default function TextField({ label, error, icon, style, secureTextEntry, multiline, onFocus, onBlur, ...inputProps }) {
  const isPassword = Boolean(secureTextEntry);
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputRow,
          multiline && styles.multilineRow,
          focused && styles.focused,
          error && styles.inputError,
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={20} color={focused ? colors.primary : colors.muted} style={styles.icon} />
        ) : null}
        <TextInput
          placeholderTextColor="#A0A7B1"
          accessibilityLabel={label}
          style={[styles.input, multiline && styles.multiline]}
          secureTextEntry={isPassword && hidden}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            style={styles.eye}
            accessibilityRole="button"
            accessibilityLabel={hidden ? `Show ${label || 'password'}` : `Hide ${label || 'password'}`}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={14} color={colors.danger} />
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  multilineRow: { alignItems: 'flex-start', paddingTop: 4 },
  focused: { borderColor: colors.primary, backgroundColor: '#fff' },
  inputError: { borderColor: colors.danger },
  icon: { marginRight: 8 },
  input: { flex: 1, paddingVertical: 13, fontSize: 16, color: colors.text },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  eye: { paddingLeft: 8, paddingVertical: 8 },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5, gap: 4 },
  error: { color: colors.danger, fontSize: 13, flexShrink: 1 },
});
