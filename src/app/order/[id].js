import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import { ErrorView, LoadingView } from '../../components/StateViews';
import { fetchOrder } from '../../api';
import { formatDate, formatPrice } from '../../utils/format';
import { colors, shadow } from '../../theme';
import ScreenBackground from '../../components/ScreenBackground';

function OrderDetailScreenContent() {
  const { id, placed } = useLocalSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setOrder(null);
    try {
      setOrder(await fetchOrder(id));
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!order) return <LoadingView message="Loading order…" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {placed === '1' ? (
        <View style={styles.success}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={styles.successText}>Order placed! We're preparing your food.</Text>
        </View>
      ) : null}

      <View style={styles.headerRow}>
        <Text style={styles.title}>Order #{order.id}</Text>
        <StatusBadge status={order.status} />
      </View>
      <Text style={styles.muted}>{formatDate(order.created_at)}</Text>

      <View style={styles.card}>
        {order.items.map((i) => (
          <View key={i.id} style={styles.row}>
            <Text style={styles.text}>
              {i.emoji} {i.quantity} × {i.name}
            </Text>
            <Text style={styles.text}>{formatPrice(i.price * i.quantity)}</Text>
          </View>
        ))}
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.total}>Total</Text>
          <Text style={styles.total}>{formatPrice(order.total)}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Deliver to</Text>
        <Text style={styles.text}>{order.customer_name} · {order.phone}</Text>
        <Text style={styles.text}>{order.address}</Text>
        {order.latitude != null ? (
          <Text style={styles.muted}>
            📍 {Number(order.latitude).toFixed(5)}, {Number(order.longitude).toFixed(5)}
          </Text>
        ) : null}
        {order.notes ? (
          <>
            <Text style={[styles.label, { marginTop: 10 }]}>Notes</Text>
            <Text style={styles.text}>{order.notes}</Text>
          </>
        ) : null}
      </View>

      <Button title="View all orders" variant="outline" onPress={() => router.push('/orders')} />
    </ScrollView>
  );
}

export default function OrderDetailScreen() {
  return (
    <ScreenBackground>
      <OrderDetailScreenContent />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  success: { backgroundColor: '#DCFCE7', borderRadius: 18, padding: 16, alignItems: 'center', marginBottom: 18 },
  successEmoji: { fontSize: 40 },
  successText: { color: colors.success, fontWeight: '700', fontSize: 16, marginTop: 6, textAlign: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  muted: { color: colors.muted, marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, ...shadow, marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  text: { fontSize: 15, color: colors.text },
  totalRow: { borderTopWidth: 1, borderColor: colors.border, marginTop: 6, paddingTop: 10 },
  total: { fontSize: 17, fontWeight: '800', color: colors.text },
  label: { fontSize: 13, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', marginBottom: 4 },
});
