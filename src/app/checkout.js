import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { EmptyView } from '../components/StateViews';
import { createOrder } from '../api';
import { useAuth } from '../context/AuthContext';
import { getCurrentAddress } from '../services/location';
import { selectItems, selectTotal, useCartStore } from '../store/cartStore';
import { formatPrice } from '../utils/format';
import { hasErrors, validateCheckout } from '../utils/validation';
import { colors, shadow } from '../theme';
import ScreenBackground from '../components/ScreenBackground';

function CheckoutScreenContent() {
  const { user } = useAuth();
  const items = useCartStore(selectItems);
  const total = useCartStore(selectTotal);
  const clearCart = useCartStore((s) => s.clear);

  const [form, setForm] = useState({
    name: user?.user_metadata?.full_name ?? '',
    phone: '',
    address: '',
    notes: '',
  });
  const [coords, setCoords] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null); // { text, showSettings }

  const update = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  async function useMyLocation() {
    setLocating(true);
    setLocationNotice(null);
    const result = await getCurrentAddress();
    setLocating(false);

    if (result.status === 'ok') {
      setCoords(result.coords);
      if (result.address) setForm((f) => ({ ...f, address: result.address }));
      setLocationNotice({
        text: result.address
          ? '📍 Address filled from your location. Add your house/unit number if needed.'
          : `📍 Location saved (${result.coords.latitude.toFixed(5)}, ${result.coords.longitude.toFixed(5)}). Please type your street address.`,
      });
    } else if (result.status === 'denied') {
      // Permission denied: the app keeps working, the user just types the address.
      setLocationNotice({
        text: 'Location permission was denied. You can type your address below instead.',
        showSettings: !result.canAskAgain,
      });
    } else if (result.status === 'services-off') {
      setLocationNotice({ text: 'Location services are turned off. Turn on GPS or type your address.' });
    } else {
      setLocationNotice({ text: `Could not get your location: ${result.message}` });
    }
  }

  async function placeOrder() {
    const found = validateCheckout(form);
    setErrors(found);
    setSubmitError(null);
    if (hasErrors(found)) return;

    setSubmitting(true);
    try {
      const order = await createOrder({
        customer_name: form.name.trim(),
        phone: form.phone.replace(/[\s-]/g, ''),
        address: form.address.trim(),
        notes: form.notes.trim(),
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        items,
        total,
      });
      clearCart();
      router.dismissAll(); // back to the menu…
      router.push({ pathname: '/order/[id]', params: { id: order.id, placed: '1' } }); // …then show the order
    } catch (e) {
      setSubmitError(e.message);
      setSubmitting(false);
    }
  }

  if (items.length === 0 && !submitting) {
    return <EmptyView emoji="🛒" title="Your cart is empty" actionLabel="Back to menu" onAction={() => router.dismissAll()} />;
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>Delivery details</Text>
        <TextField label="Receiver name" value={form.name} onChangeText={update('name')} error={errors.name} />
        <TextField
          label="Mobile number"
          value={form.phone}
          onChangeText={update('phone')}
          placeholder="09XXXXXXXXX"
          keyboardType="phone-pad"
          error={errors.phone}
        />

        <Button title="📍 Use my current location" variant="outline" onPress={useMyLocation} loading={locating} style={styles.locBtn} />
        {locationNotice ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{locationNotice.text}</Text>
            {locationNotice.showSettings ? (
              <Text style={styles.link} onPress={() => Linking.openSettings()}>
                Open Settings to allow location
              </Text>
            ) : null}
          </View>
        ) : null}

        <TextField
          label="Delivery address"
          value={form.address}
          onChangeText={update('address')}
          placeholder="House no., street, barangay, city"
          multiline
          error={errors.address}
        />
        <TextField label="Notes (optional)" value={form.notes} onChangeText={update('notes')} placeholder="e.g. no onions, call when outside" />

        <Text style={styles.section}>Order summary</Text>
        <View style={styles.summary}>
          {items.map((i) => (
            <View key={i.id} style={styles.summaryRow}>
              <Text style={styles.summaryText}>
                {i.quantity} × {i.name}
              </Text>
              <Text style={styles.summaryText}>{formatPrice(i.price * i.quantity)}</Text>
            </View>
          ))}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.total}>Total (cash on delivery)</Text>
            <Text style={styles.total}>{formatPrice(total)}</Text>
          </View>
        </View>

        {submitError ? <Text style={styles.error}>{submitError}</Text> : null}
        <Button title="Place order" onPress={placeOrder} loading={submitting} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function CheckoutScreen() {
  return (
    <ScreenBackground>
      <CheckoutScreenContent />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 12, marginTop: 4 },
  locBtn: { marginBottom: 10 },
  notice: { backgroundColor: '#FFF1E8', borderRadius: 10, padding: 12, marginBottom: 14 },
  noticeText: { color: colors.text, fontSize: 14 },
  link: { color: colors.primaryDark, fontWeight: '700', marginTop: 6 },
  summary: { backgroundColor: '#fff', borderRadius: 18, padding: 14, ...shadow, marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryText: { fontSize: 15, color: colors.text },
  totalRow: { borderTopWidth: 1, borderColor: colors.border, marginTop: 6, paddingTop: 10 },
  total: { fontSize: 16, fontWeight: '800', color: colors.text },
  error: { color: colors.danger, textAlign: 'center', marginBottom: 12 },
});
