import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import ProductList from '../components/ProductList';
import ScreenBackground from '../components/ScreenBackground';
import { HeaderActions } from '../components/HeaderActions';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { fetchProducts } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/cartStore';
import { colors, gradients } from '../theme';

const CATEGORY_EMOJI = { All: '🍽️', Meals: '🍛', Snacks: '🍟', Desserts: '🍧', Drinks: '🥤' };

function MenuHeader({ name, categories, selected, onSelect }) {
  return (
    <View>
      <LinearGradient colors={gradients.banner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
        <View style={styles.bannerText}>
          <Text style={styles.hello}>{name ? `Hi, ${name}! 👋` : 'Hello! 👋'}</Text>
          <Text style={styles.bannerTitle}>What are you craving today?</Text>
          <Text style={styles.bannerSub}>Fresh meals, delivered hot 🔥</Text>
        </View>
        <Text style={styles.bannerEmoji}>🍱</Text>
      </LinearGradient>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {categories.map((c) => {
          const active = c === selected;
          return (
            <Pressable
              key={c}
              onPress={() => onSelect(c)}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {CATEGORY_EMOJI[c] ?? '🍴'} {c}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Text style={styles.section}>{selected === 'All' ? 'Popular menu' : selected}</Text>
    </View>
  );
}

export default function MenuScreen() {
  const { user } = useAuth();
  const addItem = useCartStore((s) => s.addItem); // stable function, never changes
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [category, setCategory] = useState('All');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setStatus('loading');
    try {
      const data = await fetchProducts();
      setProducts(data);
      setStatus('ready');
      setError(null);
    } catch (e) {
      setError(e.message);
      setStatus('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Same function instances on every render → memoized cards don't re-render.
  const handleAdd = useCallback((product) => addItem(product), [addItem]);
  const handleOpen = useCallback((product) => router.push(`/product/${product.id}`), []);

  const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products]);
  const visible = useMemo(
    () => (category === 'All' ? products : products.filter((p) => p.category === category)),
    [products, category],
  );

  const name = user?.user_metadata?.full_name?.split(' ')[0];

  let content;
  if (status === 'loading') content = <LoadingView message="Loading menu…" />;
  else if (status === 'error') content = <ErrorView message={error} onRetry={() => load()} />;
  else if (products.length === 0)
    content = (
      <EmptyView emoji="🍳" title="The menu is empty" message="No items are available right now. Pull down or try again later." actionLabel="Reload" onAction={() => load()} />
    );
  else
    content = (
      <ProductList
        products={visible}
        onAdd={handleAdd}
        onOpen={handleOpen}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
        ListHeaderComponent={
          <MenuHeader name={name} categories={categories} selected={category} onSelect={setCategory} />
        }
      />
    );

  return (
    <ScreenBackground>
      <Stack.Screen options={{ headerRight: () => <HeaderActions /> }} />
      {content}
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 16,
  },
  bannerText: { flex: 1 },
  hello: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600' },
  bannerTitle: { color: '#fff', fontSize: 21, fontWeight: '900', marginTop: 4 },
  bannerSub: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 6 },
  bannerEmoji: { fontSize: 64, marginLeft: 8 },
  chips: { gap: 8, paddingBottom: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontWeight: '700', color: colors.text },
  chipTextActive: { color: '#fff' },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 16, marginBottom: 10 },
});
