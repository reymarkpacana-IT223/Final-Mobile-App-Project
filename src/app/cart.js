import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../components/Button';
import { EmptyView } from '../components/StateViews';
import { selectItems, selectTotal, useCartStore } from '../store/cartStore';
import { formatPrice } from '../utils/format';
import { colors, shadow } from '../theme';
import ScreenBackground from '../components/ScreenBackground';

function CartRow({ item, onChange, onRemove }) {
  return (
    <View style={styles.row}>
      <Text style={styles.emoji}>{item.emoji}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>{formatPrice(item.price * item.quantity)}</Text>
        <Pressable onPress={() => onRemove(item.id)} hitSlop={6}>
          <Text style={styles.remove}>Remove</Text>
        </Pressable>
      </View>
      <View style={styles.stepper}>
        <Pressable style={styles.stepBtn} onPress={() => onChange(item.id, item.quantity - 1)} accessibilityLabel={`Decrease ${item.name}`}>
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.qty}>{item.quantity}</Text>
        <Pressable style={styles.stepBtn} onPress={() => onChange(item.id, item.quantity + 1)} accessibilityLabel={`Increase ${item.name}`}>
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

function CartScreenContent() {
  const items = useCartStore(selectItems);
  const total = useCartStore(selectTotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  if (items.length === 0) {
    return (
      <EmptyView
        emoji="🛒"
        title="Your cart is empty"
        message="Add some food from the menu to get started."
        actionLabel="Browse menu"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <View style={styles.flex}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => <CartRow item={item} onChange={setQuantity} onRemove={removeItem} />}
        contentContainerStyle={styles.list}
      />
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(total)}</Text>
        </View>
        <Button title="Checkout" onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}

export default function CartScreen() {
  return (
    <ScreenBackground>
      <CartScreenContent />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
    ...shadow,
  },
  emoji: { fontSize: 32, width: 44, textAlign: 'center' },
  info: { flex: 1, marginLeft: 8 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  price: { fontSize: 14, color: colors.primaryDark, fontWeight: '700', marginTop: 2 },
  remove: { color: colors.danger, fontSize: 13, marginTop: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 18, color: colors.primary, fontWeight: '700' },
  qty: { fontSize: 16, fontWeight: '700', marginHorizontal: 10, minWidth: 20, textAlign: 'center' },
  footer: { padding: 16, borderTopWidth: 1, borderColor: colors.border, backgroundColor: '#fff' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { fontSize: 18, color: colors.muted },
  totalValue: { fontSize: 20, fontWeight: '800', color: colors.text },
});
