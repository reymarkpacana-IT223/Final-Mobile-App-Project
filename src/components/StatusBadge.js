import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export default function StatusBadge({ status }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: '#FFE8DC', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  text: { color: colors.primaryDark, fontWeight: '700', fontSize: 12, textTransform: 'capitalize' },
});
