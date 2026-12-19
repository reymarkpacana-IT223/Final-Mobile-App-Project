import { selectCount, selectTotal, useCartStore } from '../src/store/cartStore';

const adobo = { id: 1, name: 'Adobo', price: '129.00', emoji: '🍗', description: 'x' };
const tea = { id: 2, name: 'Iced Tea', price: 45, emoji: '🧋' };

const state = () => useCartStore.getState();

beforeEach(() => useCartStore.setState({ items: [] }));

describe('cart store', () => {
  it('adds items and merges the same product', () => {
    state().addItem(adobo);
    state().addItem(adobo, 2);
    state().addItem(tea);
    expect(state().items).toEqual([
      { id: 1, name: 'Adobo', price: 129, emoji: '🍗', quantity: 3 },
      { id: 2, name: 'Iced Tea', price: 45, emoji: '🧋', quantity: 1 },
    ]);
    expect(selectCount(state())).toBe(4);
    expect(selectTotal(state())).toBe(432);
  });

  it('removes an item when quantity reaches 0', () => {
    state().addItem(tea);
    state().setQuantity(2, 0);
    expect(state().items).toEqual([]);
  });

  it('removes and clears items', () => {
    state().addItem(adobo);
    state().addItem(tea);
    state().removeItem(1);
    expect(state().items.map((i) => i.id)).toEqual([2]);
    state().clear();
    expect(selectCount(state())).toBe(0);
    expect(selectTotal(state())).toBe(0);
  });
});
