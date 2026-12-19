import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Button from '../../components/Button';
import { ErrorView, LoadingView } from '../../components/StateViews';
import { fetchProduct } from '../../api';
import { useCartStore } from '../../store/cartStore';
import { formatPrice } from '../../utils/format';
import { colors } from '../../theme';
import ScreenBackground from '../../components/ScreenBackground';

function ProductDetailScreenContent() {
  const { id } = useLocalSearchParams();
  const addItem = useCartStore((s) => s.addItem);
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const load = useCallback(async () => {
    setError(null);
    setProduct(null);
    try {
      setProduct(await fetchProduct(id));
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!product) return <LoadingView />;

  const handleAdd = () => {
    addItem(product, quantity);
    router.back(); // back to the menu
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>{product.emoji}</Text>
      </View>
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.desc}>{product.description}</Text>
      <Text style={styles.price}>{formatPrice(product.price)}</Text>

      <View style={styles.stepper}>
        <Pressable style={styles.stepBtn} onPress={() => setQuantity((q) => Math.max(1, q - 1))} accessibilityLabel="Decrease quantity">
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.qty}>{quantity}</Text>
        <Pressable style={styles.stepBtn} onPress={() => setQuantity((q) => Math.min(99, q + 1))} accessibilityLabel="Increase quantity">
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>

      <Button title={`Add to cart · ${formatPrice(product.price * quantity)}`} onPress={handleAdd} />
    </ScrollView>
  );
}

export default function ProductDetailScreen() {
  return (
    <ScreenBackground>
      <ProductDetailScreenContent />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  hero: {
    backgroundColor: '#FFE8DC',
    borderRadius: 24,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emoji: { fontSize: 110 },
  category: { color: colors.primaryDark, fontWeight: '700', textTransform: 'uppercase', fontSize: 13 },
  name: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: 4 },
  desc: { fontSize: 16, color: colors.muted, marginTop: 8, lineHeight: 22 },
  price: { fontSize: 22, fontWeight: '800', color: colors.primaryDark, marginTop: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 24 },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 24, color: colors.primary, fontWeight: '700' },
  qty: { fontSize: 22, fontWeight: '700', marginHorizontal: 28, minWidth: 30, textAlign: 'center' },
});
