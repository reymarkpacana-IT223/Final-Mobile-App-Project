import { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import ProductCard, { CARD_HEIGHT } from './ProductCard';

const keyExtractor = (item) => String(item.id);
// Every row has the same height, so FlatList can skip measuring rows.
const getItemLayout = (_data, index) => ({ length: CARD_HEIGHT, offset: CARD_HEIGHT * index, index });

export default function ProductList({ products, onOpen, onAdd, Card = ProductCard, ...listProps }) {
  // Stable renderItem: re-created only when the handlers change.
  const renderItem = useCallback(
    ({ item }) => <Card product={item} onOpen={onOpen} onAdd={onAdd} />,
    [Card, onOpen, onAdd],
  );

  return (
    <FlatList
      data={products}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      getItemLayout={getItemLayout}
      initialNumToRender={10}
      windowSize={7}
      removeClippedSubviews
      contentContainerStyle={styles.content}
      {...listProps}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
});
