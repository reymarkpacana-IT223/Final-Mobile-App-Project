import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { hasErrors, validateRegister } from '../utils/validation';
import { colors } from '../theme';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  async function handleRegister() {
    const found = validateRegister(form);
    setErrors(found);
    setFormError(null);
    if (hasErrors(found)) return;

    setSubmitting(true);
    try {
      const { needsConfirmation } = await signUp(form.name.trim(), form.email.trim(), form.password);
      if (needsConfirmation) {
        setSubmitting(false);
        Alert.alert('Check your email', 'We sent you a confirmation link. Confirm it, then log in.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
      // Otherwise the user is logged in and the menu opens automatically.
    } catch (e) {
      setFormError(e.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Create account ✨" subtitle="It only takes a minute." onBack={() => router.back()}>
      <TextField label="Full name" icon="person-outline" value={form.name} onChangeText={update('name')} placeholder="Juan Dela Cruz" error={errors.name} />
      <TextField
        label="Email"
        icon="mail-outline"
        value={form.email}
        onChangeText={update('email')}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        error={errors.email}
      />
      <TextField
        label="Password"
        icon="lock-closed-outline"
        value={form.password}
        onChangeText={update('password')}
        placeholder="6+ characters, letters & numbers"
        secureTextEntry
        error={errors.password}
      />
      <TextField
        label="Confirm password"
        icon="shield-checkmark-outline"
        value={form.confirmPassword}
        onChangeText={update('confirmPassword')}
        placeholder="Type your password again"
        secureTextEntry
        error={errors.confirmPassword}
      />

      {formError ? (
        <View style={styles.formError}>
          <Ionicons name="close-circle" size={18} color={colors.danger} />
          <Text style={styles.formErrorText}>{formError}</Text>
        </View>
      ) : null}

      <Button title="Sign up" icon="checkmark-circle-outline" onPress={handleRegister} loading={submitting} style={styles.mainBtn} />
      <Button title="I already have an account" variant="outline" onPress={() => router.back()} style={styles.secondary} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  formError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  formErrorText: { color: colors.danger, flexShrink: 1 },
  mainBtn: { marginTop: 4 },
  secondary: { marginTop: 12 },
});
