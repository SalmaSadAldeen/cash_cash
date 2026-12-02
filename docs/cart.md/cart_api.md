# Frontend Cart — Hybrid localStorage + Server Cart

This document describes the frontend side of the shopping cart. The backend
implements `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, and
`DELETE /cart/items/:id` per `api_doc.md` section 7.

## Decision

Use a **hybrid cart**:

- **Guest (not logged in):** cart lives in `localStorage`.
- **Authenticated:** cart lives on the server; the server response is the only
  source of truth.
- **On login/register:** merge the guest cart into the server cart, then clear
  localStorage.

This keeps the landing page usable without an account while preserving stock
validation, cross-device carts, and authoritative totals after login.

## What localStorage may store

Only product IDs and quantities. Never store prices, names, totals, currency,
or availability — those can change and users can edit localStorage.

```json
{
  "version": 1,
  "items": [
    { "productId": 42, "quantity": 2 },
    { "productId": 88, "quantity": 1 }
  ],
  "updatedAt": "2026-11-30T10:00:00Z"
}
```

Storage key: `kashe:guest-cart:v1`.

## Data flow

```text
Guest adds item ──► localStorage (productId, quantity)
                └─► GET /products/:id (display data: name, image, price, stock)

Logged-in adds item ──► POST /cart/items ──► server cart response

Login ──► read localStorage ──► POST /cart/items per line ──► GET /cart ──► clear localStorage
```

## Frontend files

```text
src/
  lib/
    guestCart.ts        # read/write/clear localStorage, versioned schema
    cartMerge.ts        # merge guest lines into the server cart
  api/
    cart.ts             # typed API client for /cart endpoints
  state/
    CartContext.tsx     # provider + reducer, mode: 'guest' | 'server'
  hooks/
    useCart.ts          # items, totals, add, update, remove, refresh
  components/
    AddToCartButton.tsx
    CartBadge.tsx
    CartLine.tsx
  pages/
    CartPage.tsx
```

## localStorage adapter

```ts
export type GuestLine = { productId: number; quantity: number };
export type GuestCart = { version: 1; items: GuestLine[]; updatedAt: string };

const KEY = 'kashe:guest-cart:v1';

export function loadGuestCart(): GuestCart {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyGuestCart();
    const parsed = JSON.parse(raw) as GuestCart;
    if (parsed.version !== 1 || !Array.isArray(parsed.items))
      return emptyGuestCart();
    return {
      version: 1,
      items: parsed.items.filter(
        (line) =>
          Number.isInteger(line.productId) &&
          line.productId > 0 &&
          Number.isInteger(line.quantity) &&
          line.quantity >= 1,
      ),
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return emptyGuestCart();
  }
}

export function saveGuestCart(items: GuestLine[]): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 1,
        items,
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch {
    // Private mode / quota: keep the in-memory cart for this session.
  }
}

export function clearGuestCart(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

function emptyGuestCart(): GuestCart {
  return { version: 1, items: [], updatedAt: new Date().toISOString() };
}
```

## Cart state

```ts
type CartMode = 'guest' | 'server';

type CartState = {
  mode: CartMode;
  guestLines: GuestLine[];
  products: Record<number, Product>; // display data for guest lines
  serverCart: Cart | null; // server response when logged in
  loading: boolean;
  error: string | null;
};
```

Rules:

- Guest: derive `items`, `totalItems`, and `totalAmount` from `products` and
  `guestLines`. Use integer minor units for totals, or format with the same
  decimal rules as the backend.
- Logged in: render `serverCart` exactly as returned by the API.
- Never send prices or totals to the server.

## Add / update / remove

| Action       | Guest                                            | Logged in                |
| ------------ | ------------------------------------------------ | ------------------------ |
| Add          | Increment line in localStorage; clamp to `stock` | `POST /cart/items`       |
| Set quantity | Replace line quantity; clamp to `stock`          | `PATCH /cart/items/:id`  |
| Remove       | Remove line from localStorage                    | `DELETE /cart/items/:id` |
| Refresh page | Load localStorage + hydrate products             | `GET /cart`              |

`POST /cart/items` returns the whole cart. Replace the local state with that
response; do not patch it manually.

## Merge on login

```ts
export async function mergeGuestCart(api: CartApi): Promise<MergeResult> {
  const guest = loadGuestCart();
  const rejected: GuestLine[] = [];

  if (guest.items.length === 0) {
    return { rejected };
  }

  for (const line of guest.items) {
    try {
      await api.addItem(line);
    } catch (error) {
      if (isCartConflict(error)) {
        rejected.push(line); // OUT_OF_STOCK or PRODUCT_INACTIVE
      } else {
        throw error;
      }
    }
  }

  clearGuestCart();
  await api.getCart(); // authoritative totals
  return { rejected };
}
```

- Run the merge **after** tokens are stored and before redirecting to the cart.
- Do not block login if one line fails; report rejected lines in a toast.
- The API increments existing quantities. Guest 2 + server 1 becomes 3. If you
  want "max instead of sum", send only the difference.
- On logout: clear in-memory cart state; keep the server cart in the database.

## Display rules

- Show unavailable guest lines only if the product still exists; mark them
  `isAvailable: false` when inactive or `stock < quantity`.
- Disable checkout when any line is unavailable.
- Guest cart currency: `import.meta.env.VITE_STORE_CURRENCY ?? 'SYP'`.
- Cross-tab: listen to the `storage` event and reload the guest cart.

## API mapping

| Purpose               | Endpoint                                |
| --------------------- | --------------------------------------- |
| Read cart             | `GET /api/v1/cart`                      |
| Add / increment       | `POST /api/v1/cart/items`               |
| Set absolute quantity | `PATCH /api/v1/cart/items/:cartItemId`  |
| Remove                | `DELETE /api/v1/cart/items/:cartItemId` |
| Hydrate guest lines   | `GET /api/v1/products/:productId`       |

All cart endpoints require `Authorization: Bearer <accessToken>` and return
`Cache-Control: no-store`.

## Edge cases

- Product deleted while in the guest cart: drop the line or show unavailable.
- Stock reduced below quantity: clamp the guest line and show a message.
- localStorage disabled or full: fall back to in-memory state.
- Duplicate merge clicks: guard with a `merging` flag.
- Failed merge request (network): keep localStorage so the user can retry.
- Cart API returns `404` for an item already removed: treat as success in UI.

## Testing checklist

- Adapter: missing key, corrupt JSON, invalid lines, quota error.
- Reducer: add, increment, set quantity, remove, clamp.
- Merge: empty guest cart, success, partial rejection, network failure.
- UI: guest add → login → merged cart shows correct quantities.
- Unavailable line blocks checkout.
