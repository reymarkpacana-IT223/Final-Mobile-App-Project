# Performance optimization: menu list re-renders

## Problem (before)

The first version of the menu screen re-rendered **every visible menu card** each time the user
tapped "+" to add something to the cart:

```js
// BEFORE (src/app/index.js, first version)
const cart = useCartStore();                       // subscribed to the WHOLE cart store
<FlatList
  data={products}
  renderItem={({ item }) => (                      // new function every render
    <ProductCard
      product={item}
      onAdd={() => cart.addItem(item)}            // new arrow for every card, every render
      onOpen={() => router.push(`/product/${item.id}`)}
    />
  )}
/>
// ProductCard was a plain (non-memoized) component
```

Every cart change re-rendered the screen, the screen created new `onAdd`/`onOpen` functions,
and every card re-rendered, even though no card's data had changed.

## Fix (after)

| Change | File |
| --- | --- |
| `ProductCard = React.memo(ProductCardView)`: a card only re-renders when its props change | [src/components/ProductCard.js](src/components/ProductCard.js) |
| Handlers take the product as an argument and are created once with `useCallback` (`handleAdd`, `handleOpen`), so every card gets the same function | [src/app/index.js](src/app/index.js) |
| Stable `renderItem` (`useCallback`), a module-level `keyExtractor`, and `getItemLayout` (fixed row height, so no row measuring) | [src/components/ProductList.js](src/components/ProductList.js) |
| Zustand **selectors**: the menu screen does not subscribe to the cart at all; only the header `CartButton` subscribes to `selectCount` | [src/components/HeaderActions.js](src/components/HeaderActions.js), [src/store/cartStore.js](src/store/cartStore.js) |

## Measurement

The benchmark in [__tests__/performance-test.js](__tests__/performance-test.js) renders a 50-item menu
(10 cards visible on the first screen) and adds an item to the cart **20 times**. It counts how many
times a card component renders. It runs a warm-up first so the timings are fair.

Run it yourself:

```bash
npx jest performance --verbose
```

Results on the development PC (two runs):

| | Card re-renders after 20 cart updates | Time for 20 cart updates |
| --- | --- | --- |
| **Before** | **200** (10 cards × 20 updates) | 1029 ms / 568 ms |
| **After**  | **0** | 16 ms / 8 ms |

The render count is the reliable number: it is the same on every machine. The milliseconds come from
the Jest test environment, so they change from run to run and from PC to PC, but the difference is
always large.

To check it on a phone: open the React DevTools Profiler (press `j` in the Expo terminal) and
record while tapping "+" on the menu. Before the fix every card shows up as re-rendered; after
the fix, only the cart badge in the header does.
