import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { colors } from '../theme';

export function LoadingView({ message = 'Loading…' }) {
  return (
    <View style={styles.center} testID="loading-view">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

export function EmptyView({ emoji = '🍽️', title, message, actionLabel, onAction }) {
  return (
    <View style={styles.center} testID="empty-view">
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} style={styles.button} />
      ) : null}
    </View>
  );
}

export function ErrorView({ message, onRetry }) {
  return (
    <View style={styles.center} testID="error-view">
      <Text style={styles.emoji}>⚠️</Text>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? <Button title="Try again" onPress={onRetry} style={styles.button} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emoji: { fontSize: 56, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
  message: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8 },
  button: { marginTop: 20, alignSelf: 'stretch' },
});
