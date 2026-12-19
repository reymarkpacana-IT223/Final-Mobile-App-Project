import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import StatusBadge from '../components/StatusBadge';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { fetchOrders } from '../api';
import { formatDate, formatPrice } from '../utils/format';
import { colors, shadow } from '../theme';
import ScreenBackground from '../components/ScreenBackground';

function OrdersScreenContent() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      setOrders(await fetchOrders());
      setStatus('ready');
      setError(null);
    } catch (e) {
      setError(e.message);
      setStatus('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Reload every time this screen comes into view.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (status === 'loading') return <LoadingView message="Loading your orders…" />;
  if (status === 'error')
    return (
      <ErrorView
        message={error}
        onRetry={() => {
          setStatus('loading');
          load();
        }}
      />
    );
  if (orders.length === 0)
    return (
      <EmptyView emoji="🧾" title="No orders yet" message="Your orders will show up here." actionLabel="Order now" onAction={() => router.back()} />
    );

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => String(o.id)}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
      renderItem={({ item }) => {
        const count = (item.items || []).reduce((s, i) => s + i.quantity, 0);
        return (
          <Pressable style={styles.card} onPress={() => router.push(`/order/${item.id}`)}>
            <View style={styles.cardTop}>
              <Text style={styles.orderNo}>Order #{item.id}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.meta}>
              {formatDate(item.created_at)} · {count} item{count === 1 ? '' : 's'}
            </Text>
            <Text style={styles.total}>{formatPrice(item.total)}</Text>
          </Pressable>
        );
      }}
    />
  );
}

export default function OrdersScreen() {
  return (
    <ScreenBackground>
      <OrdersScreenContent />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 10, ...shadow, },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderNo: { fontSize: 16, fontWeight: '800', color: colors.text },
  meta: { color: colors.muted, marginTop: 4 },
  total: { fontSize: 16, fontWeight: '700', color: colors.primaryDark, marginTop: 6 },
});
