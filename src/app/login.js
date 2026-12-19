import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { hasErrors, validateLogin } from '../utils/validation';
import { colors } from '../theme';

export default function LoginScreen() {
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    const found = validateLogin({ email, password });
    setErrors(found);
    setFormError(null);
    if (hasErrors(found)) return;

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      // On success the protected routes unlock and the router opens the menu automatically.
    } catch (e) {
      setFormError(e.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Welcome back 👋" subtitle="Log in to continue ordering.">
      {!isConfigured ? (
        <Text style={styles.warning}>
          Supabase is not set up yet. Copy .env.example to .env, add your project URL and key, then restart Expo.
        </Text>
      ) : null}

      <TextField
        label="Email"
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={errors.email}
      />
      <TextField
        label="Password"
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
        autoComplete="password"
        error={errors.password}
        onSubmitEditing={handleLogin}
      />

      {formError ? (
        <View style={styles.formError}>
          <Ionicons name="close-circle" size={18} color={colors.danger} />
          <Text style={styles.formErrorText} accessibilityRole="alert">
            {formError}
          </Text>
        </View>
      ) : null}

      <Button title="Log in" icon="log-in-outline" onPress={handleLogin} loading={submitting} testID="login-button" style={styles.mainBtn} />

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>New here?</Text>
        <View style={styles.line} />
      </View>

      <Button title="Create an account" icon="person-add-outline" variant="outline" onPress={() => router.push('/register')} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  warning: { backgroundColor: '#FEF3C7', color: '#92400E', padding: 12, borderRadius: 12, marginBottom: 16 },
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
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 18 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { marginHorizontal: 10, color: colors.muted, fontSize: 13 },
});
