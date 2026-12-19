import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenBackground from './ScreenBackground';
import { colors } from '../theme';

/** Shared look for Login and Register: orange background, logo on top, white form card. */
export default function AuthLayout({ title, subtitle, onBack, children }) {
  const insets = useSafeAreaInsets();

  return (
    <ScreenBackground variant="auth">
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {onBack ? (
            <Pressable onPress={onBack} style={styles.back} hitSlop={10} accessibilityRole="button" accessibilityLabel="Go back">
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </Pressable>
          ) : null}

          <View style={styles.hero}>
            <View style={styles.logoWrap}>
              <Image source={require('../../assets/icon.png')} style={styles.logo} />
            </View>
            <Text style={styles.brand}>QuickOrder</Text>
            <Text style={styles.tagline}>Your favorite food, just a few taps away 🍽️</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22 },
  back: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  hero: { alignItems: 'center', marginBottom: 22, marginTop: 24 },
  logoWrap: {
    padding: 6,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  logo: { width: 84, height: 84, borderRadius: 24 },
  brand: { fontSize: 32, fontWeight: '900', color: '#fff', marginTop: 12, letterSpacing: 0.5 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.92)', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 28,
    padding: 22,
    shadowColor: '#7C2D12',
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 4, marginBottom: 18 },
});
