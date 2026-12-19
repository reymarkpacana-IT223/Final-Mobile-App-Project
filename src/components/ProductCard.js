import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../theme';
import { formatPrice } from '../utils/format';

export const CARD_HEIGHT = 104;

/**
 * One menu item. `onOpen` and `onAdd` receive the product, so the parent can pass
 * the same (useCallback) function to every card instead of a new arrow per card.
 */
export function ProductCardView({ product, onOpen, onAdd }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => onOpen(product)}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(product.price)}`}
    >
      <View style={styles.emojiWrap}>
        <Text style={styles.emoji}>{product.emoji}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.desc} numberOfLines={1}>
          {product.description}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
      </View>
      <Pressable
        testID={`add-${product.id}`}
        style={({ pressed }) => [styles.add, pressed && styles.addPressed]}
        onPress={() => onAdd(product)}
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to cart`}
        hitSlop={8}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </Pressable>
    </Pressable>
  );
}

// Performance: memo skips re-rendering a card when its props did not change
// (e.g. when the cart changes). See PERFORMANCE.md.
const ProductCard = memo(ProductCardView);
export default ProductCard;

const styles = StyleSheet.create({
  card: {
    height: CARD_HEIGHT - 12,
    marginBottom: 12,
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadow,
  },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.95 },
  emojiWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 34 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  desc: { fontSize: 13, color: colors.muted, marginTop: 2 },
  price: { fontSize: 16, fontWeight: '800', color: colors.primaryDark, marginTop: 4 },
  add: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  addPressed: { transform: [{ scale: 0.9 }] },
});
