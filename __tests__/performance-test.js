/**
 * Performance benchmark: how many menu cards re-render when the user adds items to the cart.
 *
 * BEFORE = the first version of the menu screen:
 *   - the screen subscribed to the whole cart store
 *   - renderItem was an inline arrow, each card got a new `onAdd={() => ...}` arrow
 *   - cards were not memoized
 * AFTER = the current code (src/app/index.js + ProductList + ProductCard):
 *   - React.memo card, useCallback handlers that take the product, stable renderItem,
 *     Zustand selectors, getItemLayout
 *
 * Run: npx jest performance --verbose   (the numbers are printed and saved in PERFORMANCE.md)
 */
import { memo, useCallback } from 'react';
import { FlatList } from 'react-native';
import { act, render } from '@testing-library/react-native';
import ProductList from '../src/components/ProductList';
import ProductCard, { ProductCardView } from '../src/components/ProductCard';
import { selectCount, useCartStore } from '../src/store/cartStore';

const products = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  description: 'Test item',
  price: 50 + i,
  emoji: '🍔',
}));

let cardRenders = 0;
function CountingCard(props) {
  cardRenders += 1;
  return <ProductCardView {...props} />;
}
const MemoCountingCard = memo(CountingCard); // same as the real ProductCard = memo(ProductCardView)

function MenuBefore() {
  const cart = useCartStore(); // whole store → re-renders on every cart change
  return (
    <FlatList
      data={products}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <CountingCard product={item} onOpen={() => {}} onAdd={() => cart.addItem(item)} />
      )}
    />
  );
}

function MenuAfter() {
  // Keep the parent re-rendering on each cart change (worst case) to show memo still protects the cards.
  useCartStore(selectCount);
  const addItem = useCartStore((s) => s.addItem);
  const onAdd = useCallback((p) => addItem(p), [addItem]);
  const onOpen = useCallback(() => {}, []);
  return <ProductList products={products} onAdd={onAdd} onOpen={onOpen} Card={MemoCountingCard} />;
}

const CART_UPDATES = 20;

async function measure(Screen) {
  useCartStore.setState({ items: [] });
  cardRenders = 0;
  const view = await render(<Screen />);
  const initial = cardRenders;

  cardRenders = 0;
  const start = performance.now();
  for (let i = 0; i < CART_UPDATES; i += 1) {
    await act(async () => {
      useCartStore.getState().addItem(products[i % products.length]);
    });
  }
  const ms = performance.now() - start;
  await view.unmount();
  return { initial, rerenders: cardRenders, ms };
}

describe('menu list performance', () => {
  it('the real ProductCard is wrapped in React.memo', () => {
    expect(ProductCard.$$typeof).toBe(Symbol.for('react.memo'));
    expect(ProductCard.type).toBe(ProductCardView);
  });

  it('adding to cart no longer re-renders every visible card', async () => {
    await measure(MenuBefore); // warm-up run (JIT / module loading) so the timings are fair
    await measure(MenuAfter);
    const before = await measure(MenuBefore);
    const after = await measure(MenuAfter);

    // eslint-disable-next-line no-console
    console.log(
      [
        `Cart updates: ${CART_UPDATES}`,
        `BEFORE: first render ${before.initial} cards, card re-renders ${before.rerenders}, ${before.ms.toFixed(1)} ms`,
        `AFTER:  first render ${after.initial} cards, card re-renders ${after.rerenders}, ${after.ms.toFixed(1)} ms`,
      ].join('\n'),
    );

    expect(before.rerenders).toBe(before.initial * CART_UPDATES); // every visible card, every time
    expect(after.rerenders).toBe(0);
  });
});
