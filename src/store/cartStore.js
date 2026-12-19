import { create } from 'zustand';

// Shared cart state (Zustand). Any screen can read or change it.
// items: [{ id, name, price, emoji, quantity }]
export const useCartStore = create((set) => ({
  items: [],

  addItem: (product, quantity = 1) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i,
          ),
        };
      }
      const { id, name, price, emoji } = product;
      return { items: [...state.items, { id, name, price: Number(price), emoji, quantity }] };
    }),

  setQuantity: (id, quantity) =>
    set((state) => ({
      items:
        quantity <= 0
          ? state.items.filter((i) => i.id !== id)
          : state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
    })),

  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

  clear: () => set({ items: [] }),
}));

// Selectors: components subscribe only to the value they need,
// so they don't re-render on unrelated cart changes.
export const selectItems = (state) => state.items;
export const selectCount = (state) => state.items.reduce((sum, i) => sum + i.quantity, 0);
export const selectTotal = (state) =>
  Math.round(state.items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
