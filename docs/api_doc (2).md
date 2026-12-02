# Event Decoration Platform — API Design

**Version:** 1.0
**Base URL:** `https://api.example.com/api/v1`
**Source documents:** `api_requirements.md`, `erd_tables.md` (which itself reconciles `erd.md`)

This document is the contract for the REST API. It defines every endpoint, request/response shape, status code, validation rule, and the business rules that the server must enforce. It is provider-neutral for payments and contains no implementation code.

---

## Table of Contents

1. [Conventions](#1-conventions)
2. [Error Model](#2-error-model)
3. [Enumerations](#3-enumerations)
4. [Authentication](#4-authentication)
5. [Profile](#5-profile)
6. [Products (Public)](#6-products-public)
7. [Shopping Cart](#7-shopping-cart)
8. [Orders (Customer)](#8-orders-customer)
9. [Payments](#9-payments)
10. [Reviews](#10-reviews)
11. [Admin — Products](#11-admin--products)
12. [Admin — Users](#12-admin--users)
13. [Admin — Orders](#13-admin--orders)
14. [Cross-Cutting Rules](#14-cross-cutting-rules)
15. [Endpoint Summary](#15-endpoint-summary)
16. [Assumptions](#16-assumptions)

---

## 1. Conventions

### 1.1 Transport and format

| Item | Rule |
|---|---|
| Protocol | HTTPS only. HTTP requests are rejected or redirected. |
| Content type | `application/json; charset=utf-8` for all request and response bodies. |
| Path style | Plural, kebab-free resource names: `/products`, `/cart/items`, `/orders/{orderId}`. |
| Versioning | Path versioning: `/api/v1`. |
| IDs | Unsigned 64-bit integers, serialized as JSON numbers. |
| Timestamps | ISO 8601 UTC with `Z`, e.g. `2026-11-26T09:00:00Z`. |
| Money | Decimal strings with 2 places, e.g. `"125.00"`. Never floats. Clients must never submit prices or totals. |
| Coordinates | Decimal degrees with up to 6 places. Latitude `[-90, 90]`, longitude `[-180, 180]`. |
| Booleans | JSON `true` / `false`. |
| Nullability | Optional fields that are not set are `null`, not omitted. |
| Field naming | `camelCase` in JSON. |
| Currency | A single store currency is configured server-side (default `SYP`). It is returned as `currency` and is not client-selectable. |

### 1.2 Success envelope

Single resource:

```json
{
  "data": {
    "id": 42,
    "name": "Rose Gold Balloon Arch"
  }
}
```

Collections add pagination metadata:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 134,
    "totalPages": 7
  }
}
```

Actions that produce no body return `204 No Content`.

### 1.3 Authentication

Protected endpoints require:

```http
Authorization: Bearer <access_token>
```

- Access token: JWT, **15 minutes** lifetime, claims: `sub` (user id), `role`, `iat`, `exp`, `jti`.
- Refresh token (optional): opaque, 30 days, stored **hashed** in `refresh_tokens`, rotated on use, revoked on logout.
- Missing or invalid token → `401 UNAUTHENTICATED`.
- Authenticated but wrong role → `403 FORBIDDEN`.
- Access to another user's resource → `404 NOT_FOUND` (never `403`; avoids resource enumeration).

### 1.4 Pagination

Query parameters on every list endpoint:

| Parameter | Type | Default | Rules |
|---|---|---|---|
| `page` | integer | `1` | `>= 1` |
| `limit` | integer | `20` | `1–100` |

Out-of-range values → `422 VALIDATION_ERROR`.

### 1.5 Sorting

| Parameter | Value |
|---|---|
| `sort` | Field name, e.g. `createdAt`, `price`, `name` |
| `order` | `asc` or `desc` (default `desc` for date fields, `asc` for name) |

Each endpoint lists the fields it accepts. Unknown sort fields → `422 VALIDATION_ERROR`.

### 1.6 Idempotency

Required on `POST /orders/checkout` and `POST /orders/{orderId}/payments`, and on `POST /payments/webhook` via provider event id.

```http
Idempotency-Key: 8f14e45f-ea0c-4c1a-9b2e-3d1f7c9a2b10
```

Rules:

1. Key is scoped to `(user_id, endpoint, key)`.
2. First request executes and stores: key, request-body hash, status code, response body, `createdAt`, TTL **24 hours**.
3. Replay with the **same** body → original response returned with `Idempotent-Replay: true`. `201` is replayed as `200`.
4. Same key with a **different** body → `409 IDEMPOTENCY_KEY_REUSED`.
5. A concurrent in-flight duplicate → `409 REQUEST_IN_PROGRESS` with `Retry-After: 1`; the client retries with the same key.
6. Failed requests (`4xx` validation, `5xx`) are **not** cached, except business rejections the client may safely retry (`409 OUT_OF_STOCK`, `409 CART_EMPTY`).
7. Storage: Redis with TTL, or a dedicated `idempotency_keys` table as allowed by `erd_tables.md` §8.

### 1.7 Rate limits

| Scope | Limit |
|---|---|
| `POST /auth/register`, `POST /auth/login` | 10 requests / 15 min / IP + email |
| Authenticated endpoints | 300 requests / min / user |
| `POST /payments/webhook` | Provider-allowlisted, 600 requests / min |

Exceeded → `429 TOO_MANY_REQUESTS` with `Retry-After`.

### 1.8 Request tracing

Every response includes `X-Request-Id`. The same value appears in error bodies and server logs.

---

## 2. Error Model

All errors share one shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      { "field": "quantity", "issue": "must be a positive integer" }
    ],
    "requestId": "req_01JC9Z6K4T8QW3"
  }
}
```

`details` is optional and present for field-level validation or conflict context.

### 2.1 Status codes

| HTTP | `code` | When |
|---|---|---|
| `400` | `BAD_REQUEST` | Malformed JSON, unsupported content type. |
| `401` | `UNAUTHENTICATED` | Missing, expired, revoked, or invalid token. |
| `401` | `INVALID_CREDENTIALS` | Login email/password mismatch. |
| `403` | `FORBIDDEN` | Authenticated but not permitted (role or ownership boundary that is intentionally visible). |
| `403` | `ACCOUNT_INACTIVE` | Authenticated user has been deactivated. |
| `404` | `NOT_FOUND` | Resource does not exist **or** is not owned by the caller. |
| `405` | `METHOD_NOT_ALLOWED` | Method not defined on the route. |
| `409` | `CONFLICT` | Generic state conflict. |
| `409` | `EMAIL_ALREADY_EXISTS` | Registration or admin user create/update with a duplicate email. |
| `409` | `CART_EMPTY` | Checkout with no cart items. |
| `409` | `OUT_OF_STOCK` | Requested quantity exceeds available stock. |
| `409` | `PRODUCT_INACTIVE` | Product is inactive. |
| `409` | `ORDER_NOT_EDITABLE` | Order is not `pending`. |
| `409` | `ORDER_NOT_CANCELLABLE` | Order cannot be cancelled in its current state. |
| `409` | `REVIEW_ALREADY_EXISTS` | One review per customer per product. |
| `409` | `REVIEW_NOT_ELIGIBLE` | No delivered purchase of the product. |
| `409` | `LAST_ACTIVE_ADMIN` | Operation would leave zero active admins. |
| `409` | `CANNOT_DELETE_SELF` | Admin targeting their own account. |
| `409` | `RESOURCE_IN_USE` | Delete blocked by existing orders/history. |
| `409` | `PAYMENT_ALREADY_PAID` | Payment attempt already settled. |
| `409` | `IDEMPOTENCY_KEY_REUSED` | Key reused with a different payload. |
| `409` | `REQUEST_IN_PROGRESS` | Duplicate request currently executing. |
| `422` | `VALIDATION_ERROR` | Field validation failed. |
| `429` | `TOO_MANY_REQUESTS` | Rate limit exceeded. |
| `500` | `INTERNAL_ERROR` | Unhandled server error; no internals leaked. |
| `502` | `PAYMENT_PROVIDER_ERROR` | Provider unreachable or returned an invalid response. |
| `503` | `SERVICE_UNAVAILABLE` | Dependency down or maintenance. |

### 2.2 Validation rules

- Reject unknown body fields with `422` (`additionalProperties: false`).
- Trim strings; reject whitespace-only values.
- Validation runs before any write. No partial writes on `422`.

---

## 3. Enumerations

| Enum | Values | Notes |
|---|---|---|
| `Role` | `customer`, `admin` | Registration always assigns `customer`. |
| `OrderStatus` | `pending`, `confirmed`, `preparing`, `out_for_delivery`, `delivered`, `cancelled` | Transitions in §14.1. |
| `PaymentMethod` | `CARD`, `CASH_ON_DELIVERY` | Provider-neutral. |
| `PaymentStatus` | `pending`, `paid`, `failed`, `refunded` | Only server-side verification sets `paid`. |

---

## 4. Authentication

### 4.1 `POST /auth/register`

Create a customer account and return an authenticated session.

- **Auth:** none
- **Success:** `201 Created`

**Request**

```json
{
  "name": "Layla Haddad",
  "email": "layla@example.com",
  "password": "S3cure!Passw0rd",
  "phone": "+963912345678"
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `name` | string | yes | 2–100 chars after trim. |
| `email` | string | yes | Valid email, max 254, stored lower-case, unique. |
| `password` | string | yes | 8–72 chars, at least one letter and one digit. Never stored or logged in plain text. |
| `phone` | string | yes | E.164 format, e.g. `+963912345678`. |

`role`, `isActive`, `id`, and timestamps are ignored/rejected if supplied — a client cannot self-assign `admin`.

**Response `201`**

```json
{
  "data": {
    "user": {
      "id": 15,
      "name": "Layla Haddad",
      "email": "layla@example.com",
      "phone": "+963912345678",
      "role": "customer",
      "isActive": true,
      "createdAt": "2026-11-26T09:00:00Z",
      "updatedAt": "2026-11-26T09:00:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "refreshToken": "rt_9f2c1b7e4a..."
  }
}
```

`passwordHash` is never returned by any endpoint.

**Errors:** `409 EMAIL_ALREADY_EXISTS`, `422 VALIDATION_ERROR`, `429 TOO_MANY_REQUESTS`.

---

### 4.2 `POST /auth/login`

- **Auth:** none
- **Success:** `200 OK`

**Request**

```json
{
  "email": "layla@example.com",
  "password": "S3cure!Passw0rd"
}
```

**Response `200`** — same shape as register (user + tokens).

**Errors**

| Status | Code | Condition |
|---|---|---|
| `401` | `INVALID_CREDENTIALS` | Email unknown or password mismatch. Same message and timing for both, to prevent account enumeration. |
| `403` | `ACCOUNT_INACTIVE` | `is_active = 0`. |
| `429` | `TOO_MANY_REQUESTS` | Brute-force protection. |

Login updates nothing except optional refresh-token issuance.

---

### 4.3 `POST /auth/logout`

- **Auth:** required (customer or admin)
- **Success:** `204 No Content`

**Request (optional)**

```json
{ "refreshToken": "rt_9f2c1b7e4a..." }
```

Behavior:

1. Revoke the supplied refresh token (`revoked_at = now`), or all tokens for the user when `allDevices: true` is sent.
2. Add the access token `jti` to a denylist until its natural expiry.
3. Repeated logout with the same token is idempotent and still returns `204`.

**Errors:** `401 UNAUTHENTICATED`.

---

### 4.4 Optional refresh endpoint

Only if refresh tokens are implemented (`erd_tables.md` §4.2):

`POST /auth/refresh` → body `{ "refreshToken": "..." }` → `200` with a new access token and a **rotated** refresh token. Old token is revoked. Reuse of a revoked token → `401` and revokes the whole token family.

---

## 5. Profile

Both endpoints operate on the authenticated user only. There is no `userId` path parameter, so cross-user access is structurally impossible.

### 5.1 `GET /profile`

- **Auth:** required
- **Success:** `200 OK`

```json
{
  "data": {
    "id": 15,
    "name": "Layla Haddad",
    "email": "layla@example.com",
    "phone": "+963912345678",
    "address": "Building 12, Al-Mazzeh, Damascus",
    "role": "customer",
    "isActive": true,
    "createdAt": "2026-11-26T09:00:00Z",
    "updatedAt": "2026-11-26T09:00:00Z"
  }
}
```

**Errors:** `401`, `403 ACCOUNT_INACTIVE`.

---

### 5.2 `PATCH /profile`

- **Auth:** required
- **Success:** `200 OK` (updated user)

**Request** — at least one field required; unknown fields rejected.

```json
{
  "name": "Layla Haddad",
  "phone": "+963988887777",
  "address": "New address, Damascus"
}
```

| Field | Type | Rules |
|---|---|---|
| `name` | string | 2–100 chars. |
| `email` | string | Valid, unique, lower-cased. Requires `currentPassword` (see below). |
| `phone` | string | E.164. |
| `address` | string \| null | Max 500; `null` clears it. |

- `role`, `isActive`, `id`, `passwordHash` are not patchable here.
- Changing `email` requires `currentPassword` in the same body; otherwise `422`.
- Password changes are **out of scope** for this API (no requirement). If added later, use a dedicated `POST /profile/password` endpoint with `currentPassword` + `newPassword`.

**Errors:** `401`, `409 EMAIL_ALREADY_EXISTS`, `422 VALIDATION_ERROR`.

---

## 6. Products (Public)

Read-only catalog. Only `is_active = 1` products are visible.

### 6.1 `GET /products`

- **Auth:** none
- **Success:** `200 OK`

**Query parameters**

| Parameter | Type | Default | Rules |
|---|---|---|---|
| `q` | string | — | Case-insensitive substring match on `name`. Max 100 chars. |
| `category` | string | — | Exact category match, case-insensitive. |
| `minPrice` | decimal | — | `>= 0`, `<= maxPrice` when both supplied. |
| `maxPrice` | decimal | — | `>= minPrice`. |
| `page` | integer | 1 | `>= 1`. |
| `limit` | integer | 20 | `1–100`. |
| `sort` | string | `createdAt` | One of `createdAt`, `price`, `name`. |
| `order` | string | `desc` | `asc` \| `desc`. |

**Response `200`**

```json
{
  "data": [
    {
      "id": 42,
      "name": "Rose Gold Balloon Arch",
      "description": "Pre-inflated balloon arch in rose gold and ivory.",
      "category": "عيد ميلاد",
      "price": "125.00",
      "stock": 18,
      "images": [
        "https://cdn.example.com/products/42-1.jpg",
        "https://cdn.example.com/products/42-2.jpg"
      ],
      "imageUrl": "https://cdn.example.com/products/42-1.jpg",
      "isActive": true,
      "createdAt": "2026-11-01T09:00:00Z",
      "updatedAt": "2026-11-20T12:30:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```

`images` is an ordered array of full image URLs; the first image is the primary image. `imageUrl` is a read-only compatibility alias equal to `images[0]`, or `null` when the array is empty.

**Errors:** `422 VALIDATION_ERROR` (invalid price range, page, sort).

---

### 6.2 `GET /products/{productId}`

- **Auth:** none
- **Success:** `200 OK` — single product object (same fields as above).

**Errors**

| Status | Code | Condition |
|---|---|---|
| `404` | `NOT_FOUND` | Product missing **or** `isActive = false`. |
| `422` | `VALIDATION_ERROR` | `productId` not a positive integer. |

---

## 7. Shopping Cart

All cart endpoints require authentication and operate on the caller's own cart. A cart row is created lazily on first item add.

Cart totals are **always** recomputed server-side from `cart_items.quantity × products.price`. Stored cart totals do not exist (`erd_tables.md` §4.4).

### Cart object

```json
{
  "id": 7,
  "items": [
    {
      "id": 91,
      "productId": 42,
      "name": "Rose Gold Balloon Arch",
      "imageUrl": "https://cdn.example.com/products/42.jpg",
      "unitPrice": "125.00",
      "quantity": 2,
      "subtotal": "250.00",
      "stock": 18,
      "isAvailable": true
    }
  ],
  "totalItems": 2,
  "totalAmount": "250.00",
  "currency": "SYP",
  "updatedAt": "2026-11-26T10:15:00Z"
}
```

`items[].imageUrl` is the product's primary image (`images[0]`) or `null` when the product has no images. `isAvailable` is `false` when the product was deactivated or stock dropped below the stored quantity. Such items block checkout until adjusted.

---

### 7.1 `GET /cart`

- **Auth:** required
- **Success:** `200 OK` — cart object.

If the customer has no cart yet, return an empty cart shape with `id: null`, `items: []`, `totalItems: 0`, `totalAmount: "0.00"` (or create the cart on read; both are acceptable — document one choice). This design returns the empty shape without creating a row.

**Errors:** `401`, `403 ACCOUNT_INACTIVE`.

---

### 7.2 `POST /cart/items`

- **Auth:** required
- **Success:** `201 Created` when a new line is created, `200 OK` when an existing line's quantity is increased.
- **Body**

```json
{ "productId": 42, "quantity": 2 }
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `productId` | integer | yes | Must exist and be active. |
| `quantity` | integer | yes | `>= 1`. Defaults are **not** applied — quantity is explicit. |

**Behavior**

1. Validate product exists and `is_active = 1`, else `409 PRODUCT_INACTIVE` / `404 NOT_FOUND`.
2. If a `(cart_id, product_id)` row exists, add `quantity` to it; otherwise insert.
3. Resulting quantity must be `<= products.stock`, else `409 OUT_OF_STOCK` with `details: { available: 18, requested: 20 }`.
4. Serialize per cart (row lock on `carts`) so concurrent adds cannot oversell.
5. Return the **whole cart** (not just the item) so the client has authoritative totals.

**Response `201` / `200`** — cart object.

**Errors:** `404 NOT_FOUND` (product), `409 PRODUCT_INACTIVE`, `409 OUT_OF_STOCK`, `422 VALIDATION_ERROR`.

---

### 7.3 `PATCH /cart/items/{cartItemId}`

Set the **absolute** quantity of an existing line.

- **Auth:** required
- **Success:** `200 OK` — cart object.

**Request**

```json
{ "quantity": 3 }
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `quantity` | integer | yes | `>= 1`; must not exceed current stock. |

- `0` is rejected (`422`); removal uses `DELETE`.
- Ownership: the item must belong to the caller's cart, else `404`.
- Item not found → `404 NOT_FOUND`.
- Quantity > stock → `409 OUT_OF_STOCK`.

**Errors:** `401`, `404`, `409 OUT_OF_STOCK`, `422`.

---

### 7.4 `DELETE /cart/items/{cartItemId}`

- **Auth:** required
- **Success:** `204 No Content`

Idempotent: deleting an already-deleted item returns `404` (documented behavior; clients should treat it as already removed). Ownership enforced by cart scope.

**Errors:** `401`, `404`.

---

## 8. Orders (Customer)

### Order object

```json
{
  "id": 1001,
  "userId": 15,
  "status": "pending",
  "totalAmount": "250.00",
  "currency": "SYP",
  "delivery": {
    "address": "Building 12, Al-Mazzeh, Damascus",
    "deliveryAt": "2026-11-28T15:00:00Z",
    "notes": "Call on arrival"
  },
  "items": [
    {
      "id": 5001,
      "productId": 42,
      "name": "Rose Gold Balloon Arch",
      "imageUrl": "https://cdn.example.com/products/42.jpg",
      "quantity": 2,
      "unitPrice": "125.00",
      "subtotal": "250.00"
    }
  ],
  "paymentSummary": {
    "paymentId": 300,
    "status": "pending",
    "method": "CARD"
  },
  "createdAt": "2026-11-26T10:20:00Z",
  "updatedAt": "2026-11-26T10:20:00Z"
}
```

`items[].unitPrice` and `subtotal` are immutable snapshots taken at checkout. `name`/`imageUrl` are joined for display and may reflect later catalog edits. `items[].imageUrl` is the product's primary image (`images[0]`) or `null`.

---

### 8.1 `POST /orders/checkout`

Create an order from the caller's cart, reserve stock, snapshot prices, and initiate payment — atomically.

- **Auth:** required
- **Headers:** `Idempotency-Key: <uuid>` — **required**
- **Success:** `201 Created`; replay → `200 OK` with `Idempotent-Replay: true`

**Request**

```json
{
  "deliveryAddress": "Building 12, Al-Mazzeh, Damascus",
  "deliveryAt": "2026-11-28T15:00:00Z",
  "notes": "Call on arrival",
  "paymentMethod": "CARD"
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `deliveryAddress` | string | yes | 5–500 chars. |
| `deliveryAt` | string | yes | ISO 8601 UTC. At least **24 hours** and at most **90 days** in the future. |
| `notes` | string \| null | no | Max 1,000 chars. |
| `paymentMethod` | enum | yes | `CARD` or `CASH_ON_DELIVERY`. |

**Server-side transaction (all or nothing)**

1. Look up the idempotency key; on replay return the stored response.
2. Load cart with items. Empty → `409 CART_EMPTY`.
3. Lock the cart rows.
4. For each product: `SELECT ... FOR UPDATE` **ordered by `product_id`** (deadlock avoidance). Missing or inactive → `409 PRODUCT_INACTIVE`. `quantity > stock` → `409 OUT_OF_STOCK` with the offending product.
5. Recompute `unit_price` from `products.price` and `subtotal = unit_price × quantity`; `total_amount = Σ subtotal`. Ignore any client prices.
6. Insert `orders` (`status = pending`) and `order_items` snapshots.
7. Decrement `products.stock` for every line.
8. Insert a `payments` row: `amount = total_amount`, `currency = store currency`, `payment_method`, `payment_status = pending`.
9. Delete the cart items (or empty the cart) within the same transaction.
10. Commit.
11. Call the payment provider to create an intent/session. Store the provider reference on the payment.
12. Cache the idempotent response.

If steps 1–10 fail, roll back completely. If the provider call in step 11 fails, the order still exists in `pending` with a `pending` payment; the response returns the order and instructs the client to retry payment via §9.1. This is documented so clients never assume an order is lost.

**Response `201`**

```json
{
  "data": {
    "order": { "...": "order object" },
    "payment": {
      "id": 300,
      "orderId": 1001,
      "status": "pending",
      "method": "CARD",
      "amount": "250.00",
      "currency": "SYP",
      "provider": {
        "type": "redirect",
        "redirectUrl": "https://pay.provider.example/session/abc123",
        "expiresAt": "2026-11-26T10:35:00Z"
      }
    }
  }
}
```

For `CASH_ON_DELIVERY`, `provider` is `null` and the payment stays `pending` until delivery collection is recorded internally.

**Errors**

| Status | Code | Condition |
|---|---|---|
| `400` | `BAD_REQUEST` | Missing `Idempotency-Key`. |
| `409` | `CART_EMPTY` | No cart items. |
| `409` | `PRODUCT_INACTIVE` | A cart product is inactive. |
| `409` | `OUT_OF_STOCK` | Stock recheck failed. Body includes `productId` and `available`. |
| `409` | `IDEMPOTENCY_KEY_REUSED` | Key used with a different body. |
| `409` | `REQUEST_IN_PROGRESS` | Concurrent duplicate. |
| `422` | `VALIDATION_ERROR` | Delivery fields invalid. |
| `502` | `PAYMENT_PROVIDER_ERROR` | Provider unreachable **after** the order committed. |

---

### 8.2 `GET /orders`

- **Auth:** required
- **Success:** `200 OK` — caller's orders only, newest first.

**Query parameters**

| Parameter | Type | Default | Rules |
|---|---|---|---|
| `status` | enum | — | One `OrderStatus` value. |
| `page` | integer | 1 | `>= 1`. |
| `limit` | integer | 20 | `1–100`. |
| `sort` | string | `createdAt` | `createdAt` \| `totalAmount`. |
| `order` | string | `desc` | `asc` \| `desc`. |

**Response `200`** — array of order objects (items included) + `meta`. To keep payloads small, `items` may be omitted in list mode; document the choice. This design **includes** `items` but caps `limit` at 100.

**Errors:** `401`, `422`.

---

### 8.3 `GET /orders/{orderId}`

- **Auth:** required
- **Success:** `200 OK` — full order object.

Unowned or missing order → `404 NOT_FOUND`.

**Errors:** `401`, `404`, `422`.

---

### 8.4 `PATCH /orders/{orderId}`

Edit delivery details of a **`pending`** order. Order items are never editable here.

- **Auth:** required
- **Success:** `200 OK` — updated order object.

**Request** — at least one field.

```json
{
  "deliveryAddress": "Building 5, Mezzeh, Damascus",
  "deliveryLatitude": 33.500000,
  "deliveryLongitude": 36.250000,
  "deliveryAt": "2026-11-29T12:00:00Z",
  "notes": "Leave at reception"
}
```

| Field | Type | Rules |
|---|---|---|
| `deliveryAddress` | string | 5–500 chars. |
| `deliveryLatitude` | number \| null | `[-90, 90]`; set/clear both coordinates together. |
| `deliveryLongitude` | number \| null | `[-180, 180]`; set/clear both coordinates together. |
| `deliveryAt` | string | Same 24 h–90 day window relative to **now**. |
| `notes` | string \| null | Max 1,000. |

**Rejected fields:** `items`, `totalAmount`, `status`, `userId`, `paymentMethod`, prices. Supplying them → `422 VALIDATION_ERROR` (explicitly, not silently ignored).

**Business rules**

- Order must belong to the caller → else `404`.
- Status must be `pending` → else `409 ORDER_NOT_EDITABLE`.
- Delivery time cannot be moved into the past; the 24-hour minimum still applies.

**Errors:** `401`, `404`, `409 ORDER_NOT_EDITABLE`, `422`.

---

### 8.5 `DELETE /orders/{orderId}`

Cancel an eligible order. This is a **cancellation**, not a hard delete, so history and financial records remain.

- **Auth:** required
- **Success:** `200 OK` — order object with `status: "cancelled"`.

**Rules**

1. Order must belong to the caller → else `404`.
2. Only `pending` orders may be cancelled by a customer → else `409 ORDER_NOT_CANCELLABLE`.
3. Transactionally: set `status = cancelled`, restore `products.stock` for every order item, and release the reservation.
4. If a `paid` payment exists, initiate a refund through the provider. Payment moves to `refunded` only after provider confirmation. If the refund call fails, the order is still cancelled and the payment remains `paid`; a background reconciliation job retries the refund (the schema has no intermediate refund state).
5. Repeated DELETE on an already-cancelled order returns `200` with the same cancelled order (idempotent), not an error.

**Errors:** `401`, `404`, `409 ORDER_NOT_CANCELLABLE`.

---

## 9. Payments

Provider-neutral design. The API stores only provider references and never card data. Assumptions are listed in §16.

### Payment object

```json
{
  "id": 300,
  "orderId": 1001,
  "amount": "250.00",
  "currency": "SYP",
  "method": "CARD",
  "status": "pending",
  "transactionId": null,
  "paidAt": null,
  "createdAt": "2026-11-26T10:20:00Z"
}
```

---

### 9.1 `POST /orders/{orderId}/payments`

Create a new payment attempt for an existing order (retry after failure, or pay a `CASH_ON_DELIVERY` order later if the flow allows).

- **Auth:** required (order owner)
- **Headers:** `Idempotency-Key` — required
- **Success:** `201 Created`

**Request**

```json
{ "paymentMethod": "CARD" }
```

**Rules**

- Order must belong to the caller and be in `pending` or `confirmed` → else `404` / `409`.
- Order must not already have a `paid` payment → `409 PAYMENT_ALREADY_PAID`.
- `amount` and `currency` are copied from the order; they are **not** accepted from the client. Sending them → `422`.
- Creates a `pending` payment and a provider intent. Returns provider redirect/client payload.
- Multiple failed attempts are allowed; the schema permits many payments per order.

**Response `201`**

```json
{
  "data": {
    "id": 301,
    "orderId": 1001,
    "amount": "250.00",
    "currency": "SYP",
    "method": "CARD",
    "status": "pending",
    "transactionId": null,
    "paidAt": null,
    "createdAt": "2026-11-26T10:25:00Z",
    "provider": {
      "type": "redirect",
      "redirectUrl": "https://pay.provider.example/session/def456",
      "expiresAt": "2026-11-26T10:40:00Z"
    }
  }
}
```

**Errors:** `400` (missing key), `404`, `409 PAYMENT_ALREADY_PAID`, `409 ORDER_NOT_EDITABLE` (order cancelled/delivered), `422`, `502`.

---

### 9.2 `GET /orders/{orderId}/payments/{paymentId}`

Check the server-recorded status of a payment.

- **Auth:** required (order owner)
- **Success:** `200 OK` — payment object.

**Rules**

- Both order and payment must belong to the caller → else `404`.
- Never returns raw provider secrets; only `transactionId` and status.
- This endpoint reads local state only. It does **not** call the provider — that is §9.3.

**Errors:** `401`, `404`.

---

### 9.3 `POST /orders/{orderId}/payments/{paymentId}/verify`

Verify a payment with the provider and update local state.

- **Auth:** required (order owner)
- **Success:** `200 OK` — payment object with the verified status.

**Request**

```json
{ "providerReference": "pi_3QxAbc123" }
```

`providerReference` is optional if the server already stored the provider session id. **No field indicating success is accepted** — the body cannot set `status`.

**Server behavior**

1. Load order + payment, enforce ownership → `404`.
2. If already `paid` → return `200` unchanged (idempotent, no double-charge).
3. If `refunded` → `200` unchanged.
4. Call the provider's retrieve/verify API using the stored reference.
5. Cross-check: amount equals `payments.amount`, currency matches, and the provider order reference matches this order.
6. On success: set `payment_status = paid`, `transaction_id = provider id` (unique), `paid_at = provider confirmation time`, and transition the order `pending → confirmed` if it is still `pending`.
7. On failure/decline: `payment_status = failed`; order stays `pending`.
8. Repeated or concurrent verification is safe: unique `transaction_id` plus a row lock on the payment ensures one transition.

**Response `200`**

```json
{
  "data": {
    "id": 300,
    "orderId": 1001,
    "amount": "250.00",
    "currency": "SYP",
    "method": "CARD",
    "status": "paid",
    "transactionId": "pi_3QxAbc123",
    "paidAt": "2026-11-26T10:31:00Z",
    "createdAt": "2026-11-26T10:20:00Z"
  }
}
```

**Errors**

| Status | Code | Condition |
|---|---|---|
| `404` | `NOT_FOUND` | Payment/order missing or not owned. |
| `409` | `PAYMENT_ALREADY_PAID` | Not returned here — `200` is used for idempotency. Reserved for conflicting attempts. |
| `502` | `PAYMENT_PROVIDER_ERROR` | Provider unreachable or invalid response. |
| `422` | `VALIDATION_ERROR` | Malformed `providerReference`. |

---

### 9.4 `POST /payments/webhook` (provider → server)

Asynchronous provider callback. This is the preferred confirmation path; §9.3 is the client-triggered fallback.

- **Auth:** none (network), but **signature-verified**
- **Headers:** provider signature header (e.g. `X-Provider-Signature`), plus the raw body
- **Success:** `200 OK` — `{ "received": true }`

**Rules**

1. Verify the HMAC signature against the shared secret and a timestamp tolerance (±5 min). Invalid → `401 INVALID_SIGNATURE` (do not process).
2. Deduplicate on provider event id (`Idempotency-Key` semantics). Replays return `200` without side effects.
3. Load the payment by provider reference; unknown reference → `200` (acknowledge, log, ignore) to prevent provider retry storms.
4. Re-check amount and currency before marking `paid`.
5. Apply the same state transitions as §9.3.
6. Always return quickly; heavy work goes to a background job.

Never trust webhook payload status without signature verification and amount reconciliation.

---

## 10. Reviews

### Review object

```json
{
  "id": 77,
  "productId": 42,
  "userId": 15,
  "authorName": "Layla H.",
  "rating": 5,
  "comment": "Beautiful arch, arrived on time.",
  "createdAt": "2026-11-26T12:00:00Z",
  "updatedAt": "2026-11-26T12:00:00Z"
}
```

---

### 10.1 `GET /products/{productId}/reviews`

- **Auth:** none
- **Success:** `200 OK`

**Query parameters**

| Parameter | Type | Default | Rules |
|---|---|---|---|
| `page` | integer | 1 | `>= 1`. |
| `limit` | integer | 20 | `1–100`. |
| `sort` | string | `createdAt` | `createdAt` \| `rating`. |
| `order` | string | `desc` | `asc` \| `desc`. |

**Response `200`**

```json
{
  "data": [ { "...": "review object" } ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 12,
    "totalPages": 1,
    "averageRating": 4.6
  }
}
```

`averageRating` is computed server-side over all reviews for the product (not just the page).

Missing or inactive product → `404 NOT_FOUND`.

**Errors:** `404`, `422`.

---

### 10.2 `POST /products/{productId}/reviews`

- **Auth:** required (customer)
- **Success:** `201 Created`

**Request**

```json
{
  "rating": 5,
  "comment": "Beautiful arch, arrived on time."
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `rating` | integer | yes | `1–5` inclusive. Reject decimals and strings. |
| `comment` | string \| null | no | Max 2,000 chars after trim. |

**Eligibility rules**

1. Product must exist and be active → else `404` / `409 PRODUCT_INACTIVE`.
2. The caller must have a **`delivered`** order containing this product → else `409 REVIEW_NOT_ELIGIBLE`.
3. One review per `(user_id, product_id)` → else `409 REVIEW_ALREADY_EXISTS` (unique constraint).
4. Admins do not write reviews through this endpoint.

**Response `201`** — review object.

**Errors:** `401`, `404`, `409 PRODUCT_INACTIVE`, `409 REVIEW_NOT_ELIGIBLE`, `409 REVIEW_ALREADY_EXISTS`, `422`.

---

### 10.3 `PATCH /reviews/{reviewId}`

- **Auth:** required
- **Success:** `200 OK` — updated review.

**Request** — at least one field.

```json
{ "rating": 4, "comment": "Great, slightly late delivery." }
```

- Owner only → otherwise `404 NOT_FOUND` (do not reveal existence).
- `rating` 1–5; `comment` max 2,000 or `null`.
- `productId`, `userId`, timestamps are immutable → `422` if supplied.
- No time limit is defined by the requirements; if one is desired, enforce e.g. 30 days and document it.

**Errors:** `401`, `404`, `422`.

---

### 10.4 `DELETE /reviews/{reviewId}`

- **Auth:** required
- **Success:** `204 No Content`
- Owner only → else `404`.
- Repeated delete → `404` (already gone).

**Errors:** `401`, `404`.

---

## 11. Admin — Products

All admin endpoints require `role = admin`; customers get `403 FORBIDDEN`.

### Admin product object

Same as the public product object, plus `isActive` (already present) and `createdAt`/`updatedAt`. Admin responses include inactive products.

---

### 11.1 `GET /admin/products`

- **Auth:** admin
- **Success:** `200 OK`

**Query parameters:** `q`, `category`, `isActive` (`true`/`false`), `minPrice`, `maxPrice`, `page`, `limit`, `sort` (`createdAt`, `price`, `name`, `stock`), `order`.

Returns **all** products including inactive ones.

**Response `200`** — paginated product list.

**Errors:** `401`, `403`, `422`.

---

### 11.2 `POST /admin/products`

- **Auth:** admin
- **Success:** `201 Created`

**Request**

```json
{
  "name": "Ivory Wedding Backdrop",
  "description": "Ivory drapery backdrop with warm fairy lights.",
  "category": "Wedding & Engagement",
  "price": "340.00",
  "stock": 10,
  "images": [
    "https://cdn.example.com/products/88-1.jpg",
    "https://cdn.example.com/products/88-2.jpg"
  ],
  "isActive": true
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `name` | string | yes | 2–150 chars. |
| `description` | string | yes | 1–5,000 chars. |
| `category` | string | yes | 2–100 chars; free-form but normalized (trimmed, stored as given). |
| `price` | decimal string | yes | `>= 0`, max 2 decimals, `DECIMAL(12,2)`. |
| `stock` | integer | yes | `>= 0`. |
| `images` | string[] | no | Ordered list of valid `http`/`https` URLs, max 2,048 chars each, max 10 images. Defaults to `[]`. First image is primary. `imageUrl` in responses is a read-only alias of `images[0]`. |
| `isActive` | boolean | no | Default `true`. |

**Response `201`** — product object.

**Errors:** `401`, `403`, `422`.

---

### 11.3 `GET /admin/products/{productId}`

- **Auth:** admin
- **Success:** `200 OK` — product object, including inactive products.

**Errors:** `401`, `403`, `404`.

---

### 11.4 `PATCH /admin/products/{productId}`

- **Auth:** admin
- **Success:** `200 OK` — updated product.

**Request** — any subset of the create fields. `price` changes affect **future** carts/orders only; existing `order_items.unit_price` snapshots are never rewritten.

**Rules**

- Setting `isActive = false` hides the product from the public catalog and blocks adding it to carts. Existing cart items become `isAvailable: false`; checkout rejects them.
- Reducing `stock` below quantities already in carts is allowed; affected carts fail the checkout stock recheck.
- Sending `images` replaces the entire ordered image list. Sending `[]` clears all images. Omitting `images` leaves the existing list unchanged. `imageUrl` is read-only and is not accepted in update requests.

**Errors:** `401`, `403`, `404`, `422`.

---

### 11.5 `DELETE /admin/products/{productId}`

- **Auth:** admin
- **Success:** `204 No Content`

**Rules**

1. If the product appears in any `order_items` → `409 RESOURCE_IN_USE`. The admin must deactivate it (`PATCH { "isActive": false }`) instead, preserving order history.
2. Otherwise hard-delete. Cascades remove its cart items and reviews (per FK rules).
3. Deleting an already-deleted product → `404`.

**Errors:** `401`, `403`, `404`, `409 RESOURCE_IN_USE`.

---

## 12. Admin — Users

Password hashes and refresh tokens are **never** returned. All responses use the admin user object:

```json
{
  "id": 15,
  "name": "Layla Haddad",
  "email": "layla@example.com",
  "phone": "+963912345678",
  "role": "customer",
  "isActive": true,
  "createdAt": "2026-11-26T09:00:00Z",
  "updatedAt": "2026-11-26T09:00:00Z"
}
```

---

### 12.1 `GET /admin/users`

- **Auth:** admin
- **Success:** `200 OK`

**Query parameters**

| Parameter | Type | Rules |
|---|---|---|
| `q` | string | Case-insensitive match on `name` or `email`. |
| `role` | enum | `customer` \| `admin`. |
| `isActive` | boolean | — |
| `page`, `limit` | integer | As usual. |
| `sort` | string | `createdAt` \| `name` \| `email`. |
| `order` | string | `asc` \| `desc`. |

**Errors:** `401`, `403`, `422`.

---

### 12.2 `POST /admin/users`

- **Auth:** admin
- **Success:** `201 Created`

**Request**

```json
{
  "name": "Omar Nasser",
  "email": "omar@example.com",
  "password": "An0ther!Pass",
  "phone": "+963933334444",
  "role": "admin",
  "isActive": true
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `name` | string | yes | 2–100 chars. |
| `email` | string | yes | Valid, unique, lower-cased. |
| `password` | string | yes | 8–72 chars, letter + digit. Hashed immediately. |
| `phone` | string | yes | E.164. |
| `role` | enum | no | `customer` (default) \| `admin`. **Only admins may set this.** |
| `isActive` | boolean | no | Default `true`. |

**Errors:** `401`, `403`, `409 EMAIL_ALREADY_EXISTS`, `422` (invalid role included here).

---

### 12.3 `GET /admin/users/{userId}`

- **Auth:** admin
- **Success:** `200 OK` — admin user object.

**Errors:** `401`, `403`, `404`.

---

### 12.4 `PATCH /admin/users/{userId}`

- **Auth:** admin
- **Success:** `200 OK` — updated user.

**Request** — any subset.

```json
{ "name": "Omar N.", "role": "customer", "isActive": false }
```

**Rules**

1. `email` must remain unique → `409 EMAIL_ALREADY_EXISTS`.
2. `role` must be `customer` or `admin` → else `422`.
3. **Self-protection:** an admin cannot change their **own** `role` away from `admin` or set their own `isActive = false` → `409 CANNOT_DELETE_SELF` (message clarifies the operation).
4. **Last-admin protection:** demoting or deactivating the last active admin → `409 LAST_ACTIVE_ADMIN`.
5. Password is **not** patchable here. If password reset is needed, add a separate admin endpoint later; it is not in the requirements.
6. Changing a user's email does not invalidate existing sessions; if that is required, revoke refresh tokens on email change.

**Errors:** `401`, `403`, `404`, `409 CANNOT_DELETE_SELF`, `409 LAST_ACTIVE_ADMIN`, `409 EMAIL_ALREADY_EXISTS`, `422`.

---

### 12.5 `DELETE /admin/users/{userId}`

- **Auth:** admin
- **Success:** `204 No Content`

**Rules**

1. Cannot delete the **currently authenticated** admin → `409 CANNOT_DELETE_SELF`.
2. Cannot delete the **last active admin** → `409 LAST_ACTIVE_ADMIN`.
3. A user with any orders cannot be hard-deleted (`orders.user_id` is `ON DELETE RESTRICT`) → `409 RESOURCE_IN_USE`. Deactivate instead.
4. Otherwise delete. Cascades remove the user's cart, reviews, and refresh tokens.

**Errors:** `401`, `403`, `404`, `409 CANNOT_DELETE_SELF`, `409 LAST_ACTIVE_ADMIN`, `409 RESOURCE_IN_USE`.

---

## 13. Admin — Orders

Read and delete only. There is deliberately **no** admin create, update, or status-change endpoint.

### 13.1 `GET /admin/orders`

- **Auth:** admin
- **Success:** `200 OK`

**Query parameters**

| Parameter | Type | Rules |
|---|---|---|
| `status` | enum | Any `OrderStatus`. |
| `userId` | integer | Filter by customer. |
| `from` / `to` | date-time | Inclusive `createdAt` range; `from <= to`. |
| `q` | string | Match customer email or order id. |
| `page`, `limit` | integer | As usual. |
| `sort` | string | `createdAt` \| `totalAmount`. |
| `order` | string | `asc` \| `desc`. |

**Response `200`** — paginated order objects with `items` and `paymentSummary`.

**Errors:** `401`, `403`, `422`.

---

### 13.2 `GET /admin/orders/{orderId}`

- **Auth:** admin
- **Success:** `200 OK` — full order object plus all payment attempts:

```json
{
  "data": {
    "id": 1001,
    "userId": 15,
    "status": "pending",
    "totalAmount": "250.00",
    "currency": "SYP",
    "delivery": { "...": "delivery object" },
    "items": [ { "...": "order item" } ],
    "payments": [ { "...": "payment object" } ],
    "createdAt": "2026-11-26T10:20:00Z",
    "updatedAt": "2026-11-26T10:20:00Z"
  }
}
```

**Errors:** `401`, `403`, `404`.

---

### 13.3 `DELETE /admin/orders/{orderId}`

Hard-delete an order **only when it is safe**; otherwise cancel it through the defined workflow.

- **Auth:** admin
- **Success:** `204 No Content`

**Rules**

1. If the order has any `paid` payment → `409 RESOURCE_IN_USE` (financial retention). The order must be cancelled through the cancellation workflow instead, triggering a refund.
2. If `status` is anything other than `pending` or `cancelled` → `409 ORDER_NOT_CANCELLABLE`. Admin must not erase in-flight fulfillment.
3. Deleting a `pending` order restores product stock before removal.
4. Cascades remove `order_items` and `payments` (per FK rules); only permitted after rules 1–3 pass.
5. Already deleted → `404`.

**Errors:** `401`, `403`, `404`, `409 RESOURCE_IN_USE`, `409 ORDER_NOT_CANCELLABLE`.

---

## 14. Cross-Cutting Rules

### 14.1 Order status transitions

| From | To | Trigger |
|---|---|---|
| `pending` | `confirmed` | Payment verified (`paid`) or COD confirmation |
| `confirmed` | `preparing` | Fulfillment process (internal) |
| `preparing` | `out_for_delivery` | Fulfillment process (internal) |
| `out_for_delivery` | `delivered` | Fulfillment process (internal) |
| `pending` | `cancelled` | Customer cancellation or admin deletion workflow |
| `confirmed` | `cancelled` | Internal cancellation (e.g. unfulfillable) — refund required |

All other transitions are rejected server-side. No API endpoint lets a client or admin set `status` directly; transitions happen through the payment verification, cancellation, and internal fulfillment processes.

### 14.2 Payment status transitions

| From | To | Trigger |
|---|---|---|
| `pending` | `paid` | Verified provider confirmation (server-side only) |
| `pending` | `failed` | Provider decline or timeout |
| `paid` | `refunded` | Refund confirmed after cancellation |

A client cannot write `payment_status`. `transaction_id` is unique to prevent double-processing.

### 14.3 Stock consistency

- Cart operations validate stock but do **not** reserve it.
- Checkout is the reservation point: single DB transaction with `SELECT ... FOR UPDATE` on product rows, ordered by `product_id` to prevent deadlocks.
- Stock decrement and order creation commit together or not at all.
- Cancellation restores stock in the same transaction that flips the status.
- No overselling: the stock check and decrement happen under the same lock.

### 14.4 Ownership and authorization

| Resource | Rule |
|---|---|
| Cart | Scoped by `carts.user_id = token.sub`. |
| Cart item | Must belong to the caller's cart. |
| Order | `orders.user_id = token.sub`. |
| Payment | Must belong to the caller's order. |
| Review edit/delete | `reviews.user_id = token.sub`. |
| Admin routes | `role = admin` **and** `is_active = 1`. |

Unowned resources return `404`, not `403`, to avoid enumeration.

### 14.5 Security checklist

- Passwords hashed with Argon2id or bcrypt (cost ≥ 12). Never logged.
- JWT signed with a strong secret; `jti` denylist on logout.
- Refresh tokens stored hashed and rotated.
- TLS everywhere; HSTS.
- Input validation and parameterized queries (no string-built SQL).
- Rate limiting on auth and payment endpoints.
- Webhook signature verification and timestamp tolerance.
- No card data, CVV, or provider secrets stored or returned.
- Admin responses never include `passwordHash` or refresh-token values.
- CORS restricted to known origins; no wildcard with credentials.
- Generic `500` messages; details only in server logs keyed by `requestId`.

### 14.6 Caching

| Resource | Cache policy |
|---|---|
| `GET /products`, `GET /products/{id}`, `GET /products/{id}/reviews` | `Cache-Control: public, max-age=60`; ETag supported. |
| Cart, orders, payments, profile | `Cache-Control: no-store`. |
| Admin endpoints | `Cache-Control: no-store`. |

### 14.7 Database-to-API mapping

| API concern | Table(s) |
|---|---|
| Auth / profile | `users`, `refresh_tokens` (optional) |
| Catalog | `products` |
| Cart | `carts`, `cart_items`, `products` |
| Checkout | `carts`, `cart_items`, `products`, `orders`, `order_items`, `payments` |
| Orders | `orders`, `order_items`, `payments` |
| Payments | `orders`, `payments` |
| Reviews | `reviews`, `orders`, `order_items`, `products` |
| Admin users | `users`, `orders` |
| Admin orders | `orders`, `order_items`, `payments` |
| Idempotency | Redis or `idempotency_keys` (per `erd_tables.md` §8) |

---

## 15. Endpoint Summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | — | Register customer, return tokens |
| `POST` | `/auth/login` | — | Authenticate |
| `POST` | `/auth/logout` | user | Revoke session |
| `POST` | `/auth/refresh` | refresh token | Rotate access token (optional) |
| `GET` | `/profile` | user | Read own profile |
| `PATCH` | `/profile` | user | Update own profile |
| `GET` | `/products` | — | Browse/search active products |
| `GET` | `/products/{productId}` | — | Product details |
| `GET` | `/cart` | customer | Read own cart |
| `POST` | `/cart/items` | customer | Add or increment item |
| `PATCH` | `/cart/items/{cartItemId}` | customer | Set item quantity |
| `DELETE` | `/cart/items/{cartItemId}` | customer | Remove item |
| `POST` | `/orders/checkout` | customer | Create order from cart (idempotent) |
| `GET` | `/orders` | customer | List own orders |
| `GET` | `/orders/{orderId}` | customer | Read own order |
| `PATCH` | `/orders/{orderId}` | customer | Edit delivery details (`pending` only) |
| `DELETE` | `/orders/{orderId}` | customer | Cancel `pending` order |
| `POST` | `/orders/{orderId}/payments` | customer | Start payment attempt (idempotent) |
| `GET` | `/orders/{orderId}/payments/{paymentId}` | customer | Read payment status |
| `POST` | `/orders/{orderId}/payments/{paymentId}/verify` | customer | Verify with provider |
| `POST` | `/payments/webhook` | signature | Provider async confirmation |
| `GET` | `/products/{productId}/reviews` | — | List reviews + average |
| `POST` | `/products/{productId}/reviews` | customer | Create review |
| `PATCH` | `/reviews/{reviewId}` | owner | Edit own review |
| `DELETE` | `/reviews/{reviewId}` | owner | Delete own review |
| `GET` | `/admin/products` | admin | List all products |
| `POST` | `/admin/products` | admin | Create product |
| `GET` | `/admin/products/{productId}` | admin | Read product |
| `PATCH` | `/admin/products/{productId}` | admin | Update product |
| `DELETE` | `/admin/products/{productId}` | admin | Delete product (blocked if ordered) |
| `GET` | `/admin/users` | admin | List/search users |
| `POST` | `/admin/users` | admin | Create user (any role) |
| `GET` | `/admin/users/{userId}` | admin | Read user |
| `PATCH` | `/admin/users/{userId}` | admin | Update user |
| `DELETE` | `/admin/users/{userId}` | admin | Delete user (guards apply) |
| `GET` | `/admin/orders` | admin | List all orders |
| `GET` | `/admin/orders/{orderId}` | admin | Read order + payments |
| `DELETE` | `/admin/orders/{orderId}` | admin | Safe hard-delete only |

---

## 16. Assumptions

1. **Single store currency.** Products and orders carry no currency column; the store currency is configured server-side and mirrored into `payments.currency`. Multi-currency would require schema changes.
2. **Payment provider is unspecified.** The design is provider-neutral: an intent/session is created server-side, the client is redirected or given a client payload, and confirmation is verified via §9.3 and/or §9.4. No provider name, SDK, or payload format is assumed beyond a reference id and a signature.
3. **`CASH_ON_DELIVERY`** creates a `pending` payment with no provider session. Collection is recorded by an internal process; the API never marks it `paid` from a client request.
4. **Refresh tokens are optional.** If not implemented, drop `refresh_tokens` and use short-lived access tokens plus a `jti` denylist (`erd_tables.md` §4.2).
5. **Idempotency storage** is Redis (preferred) or a dedicated `idempotency_keys` table; either satisfies the requirement.
6. **Cart read does not create a row.** An empty cart shape is returned until the first `POST /cart/items`.
7. **Customer order deletion is a cancellation**, not a hard delete, preserving financial and order history.
8. **Admin cannot change order status** — no endpoint exists, matching the requirement that status changes are internal.
9. **Admin order deletion is a safe hard delete** limited to `pending`/`cancelled` orders without a `paid` payment; anything else must go through cancellation/refund.
10. **Review window.** No review time limit is defined in the requirements; if one is introduced, it is enforced server-side and documented here.
11. **Prices are decimal strings** in JSON to preserve exact `DECIMAL(12,2)` values.
12. **404 over 403** for cross-tenant access to prevent resource enumeration.
13. **No file upload endpoints.** Product images are supplied as URLs; a separate media service is out of scope.
14. **No admin password-reset endpoint** is defined by the requirements; it is intentionally excluded rather than invented.
15. **No pagination on `GET /cart`** because a cart has a bounded number of lines.
