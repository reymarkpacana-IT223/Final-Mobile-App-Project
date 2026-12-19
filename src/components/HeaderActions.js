import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { selectCount, useCartStore } from '../store/cartStore';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export function CartButton() {
  // Subscribes only to the count, so only this button re-renders when the cart changes.
  const count = useCartStore(selectCount);
  return (
    <Pressable
      onPress={() => router.push('/cart')}
      style={styles.iconButton}
      accessibilityRole="button"
      accessibilityLabel={`Cart, ${count} items`}
      hitSlop={8}
    >
      <Ionicons name="cart-outline" size={25} color="#fff" />
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export function HeaderActions() {
  const { signOut } = useAuth();

  const confirmLogout = () => {
    Alert.alert('Log out', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => signOut().catch((e) => Alert.alert('Logout failed', e.message)),
      },
    ]);
  };

  return (
    <View style={styles.row}>
      <Pressable onPress={() => router.push('/orders')} style={styles.iconButton} hitSlop={8} accessibilityLabel="My orders">
        <Ionicons name="receipt-outline" size={23} color="#fff" />
      </Pressable>
      <CartButton />
      <Pressable onPress={confirmLogout} style={styles.iconButton} hitSlop={8} accessibilityLabel="Log out">
        <Ionicons name="log-out-outline" size={24} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { paddingHorizontal: 8, paddingVertical: 4 },
  badge: {
    position: 'absolute',
    top: -2,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.text,
    borderWidth: 1.5,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
