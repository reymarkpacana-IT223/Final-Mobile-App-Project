import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients } from '../theme';

// Faint food doodles scattered over the background.
const DOODLES = [
  { e: '🍔', top: '5%', left: '6%', r: -14 },
  { e: '🍜', top: '11%', left: '80%', r: 12 },
  { e: '🍕', top: '27%', left: '-2%', r: 20 },
  { e: '🧋', top: '36%', left: '88%', r: -8 },
  { e: '🍩', top: '52%', left: '10%', r: 10 },
  { e: '🍗', top: '63%', left: '78%', r: -18 },
  { e: '🍟', top: '77%', left: '2%', r: 6 },
  { e: '🥤', top: '88%', left: '70%', r: 14 },
  { e: '🍧', top: '93%', left: '30%', r: -10 },
];

/**
 * Background design used on every screen.
 *  variant="auth": bold orange gradient (login / register)
 *  variant="app":  soft cream gradient (all other screens)
 */
export default function ScreenBackground({ variant = 'app', children, style }) {
  const auth = variant === 'auth';
  const blob = auth ? 'rgba(255,255,255,0.13)' : 'rgba(255,107,53,0.07)';

  return (
    <View style={[styles.fill, style]}>
      <LinearGradient
        colors={auth ? gradients.auth : gradients.app}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, styles.noTouch]}>
        <View style={[styles.blob, { width: 300, height: 300, top: -110, right: -90, backgroundColor: blob }]} />
        <View style={[styles.blob, { width: 230, height: 230, bottom: -80, left: -80, backgroundColor: blob }]} />
        <View style={[styles.blob, { width: 120, height: 120, top: '42%', right: -50, backgroundColor: blob }]} />
        {DOODLES.map((d) => (
          <Text
            key={d.e}
            style={[
              styles.doodle,
              { top: d.top, left: d.left, opacity: auth ? 0.2 : 0.08, transform: [{ rotate: `${d.r}deg` }] },
            ]}
          >
            {d.e}
          </Text>
        ))}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  noTouch: { pointerEvents: 'none', overflow: 'hidden' },
  blob: { position: 'absolute', borderRadius: 999 },
  doodle: { position: 'absolute', fontSize: 34 },
});
