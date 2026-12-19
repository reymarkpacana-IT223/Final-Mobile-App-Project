# QuickOrder: a simple food ordering app

QuickOrder is an Expo (React Native) app. You log in, browse a menu, add items to a cart, check out
with your delivery details (your current location can fill in the address), and see your order history.

- **Expo SDK 58** with Expo Router; runs in **Expo Go**
- **Supabase** for login (Auth) and to save and load data (Postgres)
- **Zustand** for the cart, **Context API** for the logged-in user

## Screens

| Screen | File | Notes |
| --- | --- | --- |
| Login | `src/app/login.js` | form validation, error from the server |
| Register | `src/app/register.js` | name, email, password and confirm, validation |
| Menu | `src/app/index.js` | loads products from Supabase; loading, empty and error states; pull to refresh |
| Item details | `src/app/product/[id].js` | quantity, add to cart |
| Cart | `src/app/cart.js` | change quantity, remove; empty state |
| Checkout | `src/app/checkout.js` | delivery form with validation, **location** button, saves the order |
| My orders | `src/app/orders.js` | order history from Supabase; loading, empty and error states |
| Order details | `src/app/order/[id].js` | a single order |

Every screen except Login and Register is **protected** with `Stack.Protected` in
`src/app/_layout.js`. If you are not logged in, you are sent to Login. The header back button and the
Android back button work on every screen.

## Setup

### 1. Install

```bash
npm install
```

### 2. Create the Supabase backend (free)

1. Create a project at https://supabase.com.
2. Open **SQL Editor â†’ New query**, paste everything from [`supabase/schema.sql`](supabase/schema.sql)
   and click **Run**. This creates the `products` and `orders` tables, the security policies
   (each user only sees their own orders), and 10 sample menu items.
3. **Authentication â†’ Sign In / Providers â†’ Email**: for quick testing, turn **off** "Confirm email".
   If you leave it on, new users have to click the link in their email before they can log in.
   The app handles both cases.
4. Copy `.env.example` to `.env` and fill in the values from **Project Settings â†’ API**
   (or the **Connect** button):

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   (or the "anon" key)
   ```

   The publishable/anon key is meant to be inside the app. **Never** put the `service_role` or
   secret key in the app.

### 3. Run in Expo Go

```bash
npx expo start
```

Scan the QR code with the Expo Go app (your phone and your PC must be on the same Wi-Fi network). If
you changed `.env`, restart with `npx expo start --clear`.

## Requirements checklist

| Requirement | Where |
| --- | --- |
| 4 or more complete screens, with working navigation and back | 8 screens (table above), Expo Router Stack |
| Shared state | Zustand cart (`src/store/cartStore.js`) and Context API auth (`src/context/AuthContext.js`) |
| Backend that saves and loads data | Supabase: `src/api/index.js` loads products and orders, and saves orders |
| Loading, empty and error states | `src/components/StateViews.js`, used on Menu, Item details, Cart, Orders and Order details |
| Device feature and denied permission | Location (`src/services/location.js` and the "Use my current location" button on Checkout). If permission is denied, a message appears, you can still type the address, and an "Open Settings" link shows when Android won't ask again. GPS turned off is handled too. |
| Login, protected screens, form validation | Supabase Auth, `Stack.Protected`, `src/utils/validation.js` (login, register and checkout forms) |
| Automated tests | `npm test`: 27 tests in `__tests__/` (validation, cart store, location permission, login screen, password eye button, state views, performance) |
| Performance optimization with before/after | [`PERFORMANCE.md`](PERFORMANCE.md): card re-renders go from 200 to 0 |
| EAS build APK with its own name, icon and splash | `app.json` (name **QuickOrder**, `com.quickorder.app`, icon, orange splash), `eas.json` profile `preview` builds an APK |

## Tests

```bash
npm test                          # run all tests once
npx jest performance --verbose    # performance benchmark, prints before/after numbers
```

## Build the APK (EAS)

```bash
npm install -g eas-cli            # or use npx eas-cli@latest
eas login                         # free Expo account
eas build:configure               # first time only: links the project to your Expo account
eas build -p android --profile preview
```

When the build finishes, EAS gives you a link (and a QR code) to download the `.apk`. Install it on an
Android phone.

- The `.env` file is uploaded with the build because it is not in `.gitignore`, so the APK can reach
  Supabase. You can also add the two `EXPO_PUBLIC_...` values as EAS environment variables instead.
- Expo Go shows the app icon instead of the splash screen. The orange QuickOrder splash only appears
  in the APK.

## Icon and splash

The icon, Android adaptive icon layers, splash image and favicon in `assets/` are generated by
`scripts/generate-assets.js` (`npm run assets`). To change the colour or the logo, edit that script
and run it again. You can also replace the PNG files with your own designs of the same size.
