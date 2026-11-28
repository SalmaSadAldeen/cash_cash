# Event Decoration Platform — Microservices Architecture

**Status:** implementation reference
**Sources of truth:** `api_doc.md` (API contract v1.0), `erd_tables.md` (MySQL 8 schema)
**Public base URL:** `https://api.example.com/api/v1`

This document splits the existing platform into deployable services. It does not add business features, endpoints, or entities. Every public route in `api_doc.md` §15 is assigned below. Internal routes exist only so services can cooperate without reading each other's databases.

---

## 1. Project Overview

The platform is a single-store event-decoration shop. Customers register, browse active products, fill one cart, check out, pay, and review products they have received. Admins manage products, users, and a limited order lifecycle. Money is a server-side currency (default `SYP`). Card data never enters the system. The payment provider is unspecified.

The behavior that forces the service boundaries is checkout (`api_doc.md` §8.1 and §14.3):

1. The cart is locked and must be non-empty.
2. Each product is locked, must be active, and must have enough stock.
3. The server copies prices into `order_items`. Clients cannot send prices.
4. An order and a `pending` payment row are created, stock is reduced, and the cart is emptied.
5. Only after that commit does the server call the payment provider.
6. If the provider call fails, the order still exists. The client retries payment.

Cart, order, and payment rows therefore stay in one service so steps 1–4 remain a normal database transaction. Product stock stays in the catalog service, because the catalog is the only writer of `products`. Crossing that boundary is a short saga (reserve, then compensate), not a distributed two-phase commit.

Reviews are separate. Creating a review only needs a yes/no answer from ordering ("did this customer receive this product?") and does not belong in the checkout transaction.

There is no notification, media, or fulfillment service in the source documents. Product images are URLs. Order-status changes after payment are described as an internal process and have no public endpoint. Those transitions stay inside the ordering service and are not given a new API.

`api_requirements.md` and `erd.md` are cited by the source documents but are not in this repository. Where those documents disagree, the rule used here is recorded in §11.

---

## 2. Proposed Microservices

Four business services plus an API gateway. The gateway is the only public entrance. It is not a business service and it owns no tables.

| Service | Owns | Why it is a separate service |
|---|---|---|
| `identity-service` | Accounts, passwords, sessions, profiles | Authentication and admin user rules change on a different cycle from shopping. No other service stores passwords or refresh tokens. |
| `catalog-service` | Products and stock | Public catalog is read-heavy and cacheable. It is the only writer of price, stock, and `is_active`. |
| `ordering-service` | Cart, orders, order lines, payments | Checkout, cancellation, refunds, and payment verification are one business process. Splitting them would break the transaction the API already specifies. |
| `review-service` | Reviews | A review is written after delivery. It must not sit inside the checkout transaction or the catalog write model. |

### What is intentionally not a service

| Candidate | Decision |
|---|---|
| Cart service | Kept inside ordering. Checkout empties the cart in the same transaction as the order. |
| Payment service | Kept inside ordering. The payment row is inserted in that same transaction. Provider calls happen after commit, inside the payments module. |
| One service per table | Rejected. `cart_items`, `order_items`, and `payments` have no meaning without their parent. |
| Notification, media, search, fulfillment | Not in the API or the ERD. Not created. |
| gRPC between services | Not used. Synchronous calls are JSON over HTTP. |
| Kafka or any other broker | Not required. The only cross-service writes are idempotent REST calls plus a local retry row inside ordering. |

Inside `ordering-service`, use three modules that call each other in process: cart, orders, and payments. They share one database so checkout can use one SQL transaction. Do not turn those modules into network services.

---

## 3. Responsibilities of Each Service

### 3.1 identity-service

| Item | Detail |
|---|---|
| Responsibility | Register and authenticate customers, rotate and revoke sessions, read and update the caller's profile, and administer users. Enforce `EMAIL_ALREADY_EXISTS`, `LAST_ACTIVE_ADMIN`, `CANNOT_DELETE_SELF`, and `ACCOUNT_INACTIVE`. Registration always stores `role = customer`. |
| Entities | `users`, `refresh_tokens` (only if refresh tokens are implemented). |
| Public endpoints | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh` (optional), `GET /profile`, `PATCH /profile`, `GET /admin/users`, `POST /admin/users`, `GET /admin/users/{userId}`, `PATCH /admin/users/{userId}`, `DELETE /admin/users/{userId}` |
| Talks to | `ordering-service` before deleting a user. `review-service` to delete that user's reviews when the user delete is allowed. |
| Communication | Synchronous REST. Identity does not publish events. |

Password hashes and refresh-token hashes never leave this service. Other services store a numeric user id only.

On logout, identity revokes the refresh token and writes the access-token `jti` to a denylist until `exp`. The gateway reads that denylist. Deactivating a user also revokes that user's refresh tokens and records a "reject access tokens issued before this time" marker for that user id.

### 3.2 catalog-service

| Item | Detail |
|---|---|
| Responsibility | Public read of active products, admin product management, and stock changes. Public reads hide inactive products (`404`, not a disabled flag). Deleting a product that appears on any order is `409 RESOURCE_IN_USE`; the admin deactivates it instead. Price changes never rewrite historical order lines. |
| Entities | `products`. Internal table `stock_reservations` (see §8). |
| Public endpoints | `GET /products`, `GET /products/{productId}`, `GET /admin/products`, `POST /admin/products`, `GET /admin/products/{productId}`, `PATCH /admin/products/{productId}`, `DELETE /admin/products/{productId}` |
| Talks to | `ordering-service` (does any order line reference this product? purge cart lines on hard delete). `review-service` (purge reviews on hard delete). |
| Communication | Synchronous REST. |

Stock rules owned here:

- Cart operations do not reserve stock. They only ask whether the product is active and whether `quantity <= stock`.
- Checkout reserves stock by locking product rows `ORDER BY id` inside one catalog transaction.
- The same reservation key decrements stock once. A repeat call returns the original prices and does not decrement again.
- Release adds the reserved quantity back once.

### 3.3 ordering-service

| Item | Detail |
|---|---|
| Responsibility | One cart per customer, checkout, customer and admin order reads, delivery edits while `pending`, customer cancellation, admin hard-delete when the API allows it, payment attempts, provider verification, the provider webhook, and refunds. |
| Entities | `carts`, `cart_items`, `orders`, `order_items`, `payments`. |
| Public endpoints | Cart: `GET /cart`, `POST /cart/items`, `PATCH /cart/items/{cartItemId}`, `DELETE /cart/items/{cartItemId}`. Orders: `POST /orders/checkout`, `GET /orders`, `GET /orders/{orderId}`, `PATCH /orders/{orderId}`, `DELETE /orders/{orderId}`. Payments: `POST /orders/{orderId}/payments`, `GET /orders/{orderId}/payments/{paymentId}`, `POST /orders/{orderId}/payments/{paymentId}/verify`, `POST /payments/webhook`. Admin: `GET /admin/orders`, `GET /admin/orders/{orderId}`, `DELETE /admin/orders/{orderId}`. |
| Talks to | `catalog-service` for product facts, stock reserve, stock release, and reservation confirm. `identity-service` when an admin order search needs a customer email. |
| Communication | Synchronous REST. A local retry table replays stock release and provider refunds. No broker. |

Local copies, not foreign keys:

- `cart_items.product_id` and `order_items.product_id` are plain product ids.
- `orders.user_id` and `carts.user_id` are plain user ids.
- `order_items` also stores `product_name` and `image_url` copied at checkout so an order can still be shown if the catalog is down. On a successful catalog batch read, overlay the current name and image (the API says those two fields may follow later catalog edits). Never overwrite `unit_price` or `subtotal`.

`Idempotency-Key` for checkout and for `POST /orders/{orderId}/payments` is stored in this service, scoped to `(user_id, endpoint, key)`, with the rules in `api_doc.md` §1.6. Webhook deduplication uses the provider event id.

There is no public route to set `orders.status` or `payments.payment_status`. The payments module moves an order from `pending` to `confirmed` only after a verified payment or an internal cash-on-delivery collection. Later fulfillment states are an internal state machine in this service (§7.6).

### 3.4 review-service

| Item | Detail |
|---|---|
| Responsibility | List reviews and the average rating, and let a customer create, edit, and delete their own review. One review per customer per product. The author must have a `delivered` order containing that product. Admins do not create reviews. |
| Entities | `reviews`. |
| Public endpoints | `GET /products/{productId}/reviews`, `POST /products/{productId}/reviews`, `PATCH /reviews/{reviewId}`, `DELETE /reviews/{reviewId}` |
| Talks to | `catalog-service` (product exists and is active). `ordering-service` (delivered purchase). `identity-service` (author display name, read once at create time). |
| Communication | Synchronous REST. The display name is copied onto the review row as `author_name`. Later profile renames do not rewrite old reviews (the API returns the name stored with the review). |

`reviews.user_id` and `reviews.product_id` are plain ids. There is no foreign key to `users` or `products`.

---

## 4. Entity Ownership Table

Business tables are exactly the nine tables in `erd_tables.md` §3. A service may read another service's id. It may not query another service's tables or declare a foreign key across services.

| Table | Owner | Written by | Plain ids (no cross-service FK) |
|---|---|---|---|
| `users` | identity-service | identity-service | — |
| `refresh_tokens` | identity-service | identity-service | `user_id` → identity `users.id` (same database, real FK, `ON DELETE CASCADE`) |
| `products` | catalog-service | catalog-service | — |
| `carts` | ordering-service | ordering-service | `user_id` → identity user id |
| `cart_items` | ordering-service | ordering-service | `cart_id` FK inside ordering. `product_id` → catalog product id |
| `orders` | ordering-service | ordering-service | `user_id` → identity user id |
| `order_items` | ordering-service | ordering-service | `order_id` FK inside ordering. `product_id` → catalog product id. Local copies: `product_name`, `image_url` |
| `payments` | ordering-service | ordering-service | `order_id` FK inside ordering |
| `reviews` | review-service | review-service | `user_id` → identity user id. `product_id` → catalog product id. Local copy: `author_name` |

Foreign keys that the monolith used across these groups are replaced by a service call **before** the delete:

| Old database rule | Replacement |
|---|---|
| `orders.user_id` `ON DELETE RESTRICT` | Identity asks ordering whether the user has any order. If yes, `409 RESOURCE_IN_USE`. |
| `order_items.product_id` `ON DELETE RESTRICT` | Catalog asks ordering whether any order line uses the product. If yes, `409 RESOURCE_IN_USE`. |
| Deleting a user cascades reviews and the cart | After the checks pass, identity calls review-service and ordering-service to delete that user's reviews and cart, then deletes the user. |
| Deleting a product cascades cart lines and reviews | After the order-line check passes, catalog calls ordering and review-service to purge those rows, then deletes the product. |
| Deleting an order cascades payments | Stays inside ordering. Same database. |

`user_id` uniqueness on `carts`, and uniqueness of `(cart_id, product_id)`, `(order_id, product_id)`, `(user_id, product_id)` on reviews, stay as unique constraints in the owning database.

Profile `address` is part of `GET /profile` and `PATCH /profile`, but `erd_tables.md` §4.1 has no `address` column. See §11. Do not store it in another service.

---

## 5. API Endpoints Distribution Table

Paths are relative to `/api/v1`. Auth values match `api_doc.md` §15.

| Method | Path | Auth | Owner |
|---|---|---|---|
| `POST` | `/auth/register` | — | identity-service |
| `POST` | `/auth/login` | — | identity-service |
| `POST` | `/auth/logout` | user | identity-service |
| `POST` | `/auth/refresh` | refresh token | identity-service (optional; implement only with `refresh_tokens`) |
| `GET` | `/profile` | user | identity-service |
| `PATCH` | `/profile` | user | identity-service |
| `GET` | `/products` | — | catalog-service |
| `GET` | `/products/{productId}` | — | catalog-service |
| `GET` | `/cart` | customer | ordering-service |
| `POST` | `/cart/items` | customer | ordering-service |
| `PATCH` | `/cart/items/{cartItemId}` | customer | ordering-service |
| `DELETE` | `/cart/items/{cartItemId}` | customer | ordering-service |
| `POST` | `/orders/checkout` | customer | ordering-service |
| `GET` | `/orders` | customer | ordering-service |
| `GET` | `/orders/{orderId}` | customer | ordering-service |
| `PATCH` | `/orders/{orderId}` | customer | ordering-service |
| `DELETE` | `/orders/{orderId}` | customer | ordering-service |
| `POST` | `/orders/{orderId}/payments` | customer | ordering-service |
| `GET` | `/orders/{orderId}/payments/{paymentId}` | customer | ordering-service |
| `POST` | `/orders/{orderId}/payments/{paymentId}/verify` | customer | ordering-service |
| `POST` | `/payments/webhook` | provider signature | ordering-service |
| `GET` | `/products/{productId}/reviews` | — | review-service |
| `POST` | `/products/{productId}/reviews` | customer | review-service |
| `PATCH` | `/reviews/{reviewId}` | owner | review-service |
| `DELETE` | `/reviews/{reviewId}` | owner | review-service |
| `GET` | `/admin/products` | admin | catalog-service |
| `POST` | `/admin/products` | admin | catalog-service |
| `GET` | `/admin/products/{productId}` | admin | catalog-service |
| `PATCH` | `/admin/products/{productId}` | admin | catalog-service |
| `DELETE` | `/admin/products/{productId}` | admin | catalog-service |
| `GET` | `/admin/users` | admin | identity-service |
| `POST` | `/admin/users` | admin | identity-service |
| `GET` | `/admin/users/{userId}` | admin | identity-service |
| `PATCH` | `/admin/users/{userId}` | admin | identity-service |
| `DELETE` | `/admin/users/{userId}` | admin | identity-service |
| `GET` | `/admin/orders` | admin | ordering-service |
| `GET` | `/admin/orders/{orderId}` | admin | ordering-service |
| `DELETE` | `/admin/orders/{orderId}` | admin | ordering-service |

**Coverage:** 38 routes. 37 are required. `POST /auth/refresh` is optional, as in the API. No public route is dropped or added.

The gateway routes by path prefix:

| Prefix | Service |
|---|---|
| `/auth`, `/profile`, `/admin/users` | identity-service |
| `/products` except `.../reviews`, `/admin/products` | catalog-service |
| `/products/{productId}/reviews` | review-service |
| `/reviews` | review-service |
| `/cart`, `/orders`, `/payments/webhook`, `/admin/orders` | ordering-service |

---

## 6. Service-to-Service Communication

### 6.1 API gateway

The gateway authenticates and forwards. It does not contain checkout, stock, or role business rules such as "last active admin".

On every request:

1. Strip client-supplied `X-User-Id`, `X-User-Role`, and `X-User-Email`.
2. For protected routes, verify the access token (signature, `exp`, `jti` denylist, and the deactivation cutoff). Inject `X-User-Id` and `X-User-Role` from the token.
3. Copy `X-Request-Id` from the client, or generate one. Forward the same value to the service as `X-Request-Id` and `X-Correlation-Id`. Return it on the response.
4. Forward `Idempotency-Key` and `Authorization` unchanged when the target route needs them.
5. Do not expose `/internal/*`.

Rate limits from `api_doc.md` §1.7 are enforced at the gateway (auth limits by IP + email, authenticated limits by user, webhook limit by provider allow-list).

Downstream services still check role and ownership. They trust identity headers only from the private network, never from a browser.

### 6.2 Call rules

- Check local state before any remote call (empty cart, ownership, order status, last-admin).
- Put a timeout on every outbound call. Retry only timeouts, connection failures, and `5xx`. Do not retry `4xx`.
- Retried writes send the same `Idempotency-Key` the client sent, or a deterministic key documented below.
- There is no two-phase commit. The checkout saga's compensating action is "release this reservation".

### 6.3 Internal REST contracts

These routes are private. They are not part of the public API. Responses use the same error envelope as the public API.

**Catalog, called by ordering**

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/internal/products/batch` | Body: `{ "ids": [42, 43] }`. Returns `name`, `imageUrl`, `price`, `stock`, `isActive` for each id. One call per cart or order read. Missing ids are listed, not fetched one by one. |
| `POST` | `/internal/stock/reservations` | Body: `{ "reservationKey": "<Idempotency-Key>", "lines": [{ "productId": 42, "quantity": 2 }] }`. Locks products by `id`, rejects inactive or insufficient stock, decrements stock, stores the reservation, returns unit prices and display fields. Same key returns the first result and does not decrement again. |
| `POST` | `/internal/stock/reservations/{reservationKey}/confirm` | Marks the reservation `confirmed` after the order commits. No stock change. Idempotent. |
| `POST` | `/internal/stock/reservations/{reservationKey}/release` | Adds the reserved quantities back once. Idempotent. Used for abandoned checkout, customer cancel, and admin delete of a `pending` order. |

**Ordering, called by catalog, identity, and review**

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/internal/users/{userId}/has-orders` | `{ "hasOrders": true }` or `false`. Used before user delete. |
| `DELETE` | `/internal/users/{userId}/cart` | Deletes that user's cart and items. Idempotent if already gone. |
| `DELETE` | `/internal/products/{productId}/cart-items` | Deletes cart lines for one product. Idempotent. |
| `GET` | `/internal/products/{productId}/has-order-items` | `{ "inUse": true }` or `false`. Used before product delete. |
| `GET` | `/internal/purchases/delivered` | Query `userId`, `productId`. `{ "eligible": true }` or `false`. |
| `GET` | `/internal/reservations/{reservationKey}` | `{ "state": "used" }` or `{ "state": "unknown" }`. Used only by the abandoned-reservation job. |

**Review, called by identity and catalog**

| Method | Path | Purpose |
|---|---|---|
| `DELETE` | `/internal/users/{userId}/reviews` | Deletes that user's reviews. Idempotent. |
| `DELETE` | `/internal/products/{productId}/reviews` | Deletes that product's reviews. Idempotent. |

**Identity, called by ordering and review**

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/internal/users/{userId}` | `{ "id", "name", "email", "isActive" }`. No password hash. Review create uses `name` once. |
| `GET` | `/internal/users` | Query `email`. Used when `GET /admin/orders?q=` is an email rather than an order id. Returns matching user ids only. |

Catalog batch and stock calls must not be skipped in favor of a direct SQL join. Ordering never opens a connection to `catalog_db`.

### 6.4 Events

No cross-service events are required.

Work that must survive a crash is a row written in the **same** ordering transaction as the business change, then a worker in ordering calls catalog or the payment provider:

| Local row | When it is written | Worker action |
|---|---|---|
| `pending_stock_releases` | Order is set to `cancelled`, or a `pending` order is hard-deleted | `POST .../release` until catalog returns success |
| `pending_refunds` | Cancellation committed and the payment is `paid` | Call the provider refund. On success set `payment_status = refunded`. On failure leave `paid` and retry, matching `api_doc.md` §8.5 |

The worker and the request may both call release or refund. The catalog reservation and the provider refund must be idempotent, so a duplicate call is safe.

### 6.5 Who calls whom

| From | To | When | Method |
|---|---|---|---|
| Gateway | all four services | Every public request | REST proxy |
| ordering | catalog | Cart reads, add/update quantity, checkout reserve/confirm/release | REST |
| ordering | identity | Admin order search by email | REST |
| review | catalog | Review create and public list (product must exist; inactive product is `404`) | REST |
| review | ordering | Review create eligibility | REST |
| review | identity | Copy author name on create | REST |
| identity | ordering | User delete: `has-orders`, then delete cart | REST |
| identity | review | User delete: delete reviews | REST |
| catalog | ordering | Product delete: `has-order-items`, then delete cart lines | REST |
| catalog | review | Product delete: delete reviews | REST |

---

## 7. Main Business Workflows

### 7.1 Register and log in

1. `POST /auth/register` creates a `users` row with `role = customer` and `is_active = 1`. A client-supplied `role` is rejected.
2. Identity returns the user (never `password_hash`) and tokens.
3. `POST /auth/login` checks the hash. Unknown email and bad password return the same `401 INVALID_CREDENTIALS`. `is_active = 0` returns `403 ACCOUNT_INACTIVE`.
4. `POST /auth/logout` revokes the refresh token if one was sent, and denylists the access token `jti`.
5. Later requests hit the gateway. The gateway verifies the JWT and injects `X-User-Id` and `X-User-Role`.
6. `GET /profile` and `PATCH /profile` touch only the caller. Email changes require `currentPassword`.

No other service is involved.

### 7.2 Browse products

1. `GET /products` and `GET /products/{productId}` are public and served only by catalog.
2. Inactive or missing products are `404` on the detail route.
3. `Cache-Control: public, max-age=60` applies to these reads and to public review lists. Cart, orders, payments, profile, and admin routes stay `no-store`.

### 7.3 Cart

1. `GET /cart` with no cart row returns `id: null` and empty totals. It does not insert a cart.
2. `POST /cart/items` creates the cart on first use. Ordering checks ownership locally, then calls `POST /internal/products/batch` for that product.
3. Unknown product → `404`. Inactive → `409 PRODUCT_INACTIVE`. Resulting quantity above stock → `409 OUT_OF_STOCK`.
4. Ordering locks the cart row, then inserts or increments `cart_items`. Stock is not reduced.
5. The response totals are `quantity × price` from the batch response, not from the client.
6. `PATCH` and `DELETE` require the line to belong to the caller's cart. Otherwise `404`.

If the catalog batch call fails, ordering returns `503 SERVICE_UNAVAILABLE`. It must not invent a price.

### 7.4 Checkout

This is the only distributed write in the normal customer path. Ordering is the orchestrator.

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Ordering
    participant Catalog
    participant Provider as Payment provider

    Client->>Gateway: POST /orders/checkout + Idempotency-Key
    Gateway->>Ordering: forward user headers
    Ordering->>Ordering: replay key or lock cart
    alt cart empty
        Ordering-->>Client: 409 CART_EMPTY
    else cart has lines
        Ordering->>Catalog: POST /internal/stock/reservations
        alt inactive or insufficient stock
            Catalog-->>Ordering: 409
            Ordering-->>Client: 409 PRODUCT_INACTIVE or OUT_OF_STOCK
        else reserved
            Catalog-->>Ordering: prices and reservation
            Ordering->>Ordering: insert order, items, payment; empty cart
            alt local commit fails
                Ordering->>Catalog: POST release
                Ordering-->>Client: error, nothing left pending
            else committed
                Ordering->>Catalog: POST confirm
                Ordering->>Provider: create payment session
                Ordering-->>Client: 201 order + payment
            end
        end
    end
```

Local checks before the catalog call: idempotency replay, cart non-empty, caller owns the cart.

Catalog, in one transaction: lock `products` by ascending `id`, check `is_active` and stock, decrement, insert `stock_reservations` as `reserved`.

Ordering, in one transaction after a successful reserve: insert `orders` (`pending`), `order_items` (price snapshot plus copied name and image), and `payments` (`pending`, amount copied from the order total). Delete cart items. Store the reservation key on the order.

Then:

- Confirm the reservation so the reconciliation job will not put the stock back.
- Call the provider. Store the provider reference on the payment.
- Cash on delivery skips the provider. `provider` is `null` and the payment stays `pending`.

If the process crashes after reserve and before the order commit, catalog still holds a `reserved` row. The reconciliation job in §7.7 releases it. If the crash is after the order commit and before confirm, the job sees the reservation key on the order and confirms instead of releasing.

A retried checkout with the same idempotency key and body returns the stored response (`200`, `Idempotent-Replay: true`) and must not reserve stock again. The reservation key **is** that idempotency key.

### 7.5 Payment

All of this stays inside ordering. No second service.

1. `POST /orders/{orderId}/payments` is for a later attempt. The order must belong to the caller and be `pending` or `confirmed`. A `paid` payment already on the order returns `409 PAYMENT_ALREADY_PAID`. Amount and currency are copied from the order.
2. `GET .../payments/{paymentId}` reads the local row only. It does not call the provider.
3. `POST .../verify` loads the payment, returns `200` unchanged when it is already `paid` or `refunded`, then asks the provider. Amount, currency, and order reference must match. Success sets `paid`, `transaction_id`, `paid_at`, and moves the order `pending → confirmed` in one ordering transaction. Decline sets the payment to `failed` and leaves the order `pending`.
4. `POST /payments/webhook` checks the provider signature and timestamp. Bad signatures are rejected and not applied. A repeated provider event id returns `200` with no further writes. Unknown references return `200` and are ignored. The state change is the same as verify.
5. The client cannot send a success flag.

### 7.6 Cancel, refund, and admin delete

**Customer `DELETE /orders/{orderId}`**

1. Not the caller's order → `404`. Not `pending` → `409 ORDER_NOT_CANCELLABLE`. Already `cancelled` → `200` with the same order.
2. One ordering transaction sets `status = cancelled` and inserts `pending_stock_releases`. If the payment is `paid`, it also inserts `pending_refunds`. It does not delete the order or the payment.
3. The handler then calls catalog release once. Failure does not roll the cancellation back; the worker retries.
4. A paid payment is sent to the provider for refund. The payment becomes `refunded` only after the provider confirms. If that call fails, the order stays `cancelled`, the payment stays `paid`, and the worker retries.

**Admin `DELETE /admin/orders/{orderId}`**

1. Any `paid` payment → `409 RESOURCE_IN_USE`.
2. Status other than `pending` or `cancelled` → `409 ORDER_NOT_CANCELLABLE`.
3. A `pending` order writes `pending_stock_releases`, then the order, lines, and payments are deleted in one ordering transaction.
4. A `cancelled` order is deleted without a second stock release (release already happened at cancellation).

**Internal fulfillment**

`api_doc.md` §14.1 allows `confirmed → preparing → out_for_delivery → delivered`, and `confirmed → cancelled` when the shop cannot fulfill (refund required). No public endpoint performs these moves. They are private operations in ordering, using the same release and refund mechanism as customer cancel. Do not add `PATCH /admin/orders/{id}` with a `status` field; the API forbids it.

Cash on delivery is marked `paid` only by that same internal process, never by the client. That update uses the same `pending → paid` and `pending → confirmed` transition as card verification.

### 7.7 Abandoned reservations

A catalog job finds `stock_reservations` in `reserved` older than 15 minutes. For each key it calls `GET /internal/reservations/{reservationKey}`.

| Ordering answer | Catalog action |
|---|---|
| `used` | Confirm the reservation. Leave stock as it is. |
| `unknown` | Release the reservation. |

Fifteen minutes is an operational timeout, not a business rule from the API. It only bounds stock held by a crashed checkout.

### 7.8 Reviews

1. `GET /products/{productId}/reviews` calls catalog to ensure the product exists and is active, then reads reviews locally and computes `averageRating` across all of that product's reviews.
2. `POST` checks the product, then `GET /internal/purchases/delivered`. If `eligible` is false → `409 REVIEW_NOT_ELIGIBLE`. It reads the author's name from identity, inserts the review, and relies on `UNIQUE (user_id, product_id)` for `409 REVIEW_ALREADY_EXISTS`.
3. `PATCH` and `DELETE` are owner-only. Someone else's review is `404`.

### 7.9 Admin product delete and admin user delete

**Product**

1. `GET /internal/products/{productId}/has-order-items`. If `inUse`, return `409 RESOURCE_IN_USE` and stop.
2. `DELETE /internal/products/{productId}/cart-items`.
3. `DELETE /internal/products/{productId}/reviews`.
4. Delete the product in catalog.
5. Steps 2 and 3 are idempotent. If step 4 fails, the client can retry the delete safely.

**User**

1. Reject self-delete and deletion of the last active admin locally.
2. `GET /internal/users/{userId}/has-orders`. If true, `409 RESOURCE_IN_USE`.
3. Delete reviews, then the cart, then the user (refresh tokens cascade inside identity).

---

## 8. Database Ownership

One MySQL 8 database per service. `synchronize` is off; each service ships its own migrations. No service has a connection string for another service's database.

| Database | Tables | Notes |
|---|---|---|
| `identity_db` | `users`, `refresh_tokens` | `refresh_tokens` is omitted entirely if refresh tokens are not built. Redis (or the same MySQL denylist table) holds access-token `jti` values and the per-user deactivation cutoff. That store is written only by identity and read by the gateway. |
| `catalog_db` | `products`, `stock_reservations` | `stock_reservations`: `reservation_key` unique, `product_id` FK to `products` (same database), `quantity`, `status` (`reserved`, `confirmed`, `released`), timestamps. This table is the distributed replacement for "lock the product row inside the checkout transaction". It is not a new business entity. |
| `ordering_db` | `carts`, `cart_items`, `orders`, `order_items`, `payments`, `idempotency_keys`, `pending_stock_releases`, `pending_refunds` | Real foreign keys only among these shopping tables. `idempotency_keys` matches `api_doc.md` §1.6 (Redis is allowed instead; do not use both). `order_items.product_name` and `order_items.image_url` are local copies. `orders.stock_reservation_key` stores the checkout idempotency key. |
| `review_db` | `reviews` | `author_name` is a local copy. `UNIQUE (user_id, product_id)`. |

`erd_tables.md` §4.6 also requires delivery coordinates: both latitude and longitude set, or both null, with the documented ranges. Those columns live on `orders` in `ordering_db` even though the ER diagram omits them. See §11.

Suggested order columns that are not cross-service foreign keys: `stock_reservation_key VARCHAR(255) NULL`. It is null for orders that never reserved (should not happen for checkout) and is set before commit.

Indexes in `erd_tables.md` §6 stay in the owning database. In particular, ordering keeps `(user_id, created_at)` and `payments.transaction_id` unique. Catalog keeps `category`, `is_active`, and `name` indexes.

---

## 9. Architecture Diagram

```mermaid
flowchart TB
    Client[Customer and admin clients]
    Provider[Payment provider]
    Client --> GW[API Gateway]
    Provider -->|POST /payments/webhook| GW

    GW --> ID[identity-service]
    GW --> CAT[catalog-service]
    GW --> ORD[ordering-service]
    GW --> REV[review-service]

    ID --- IDB[(identity_db)]
    CAT --- CDB[(catalog_db)]
    ORD --- ODB[(ordering_db)]
    REV --- RDB[(review_db)]

    ORD -->|REST batch, reserve, confirm, release| CAT
    ORD -->|REST user lookup by email| ID
    REV -->|REST product active| CAT
    REV -->|REST delivered purchase| ORD
    REV -->|REST author name| ID
    ID -->|REST has orders, delete cart| ORD
    ID -->|REST delete reviews| REV
    CAT -->|REST in use, delete cart lines| ORD
    CAT -->|REST delete reviews| REV
    CAT -->|REST reservation still used?| ORD
```

The gateway is the only component that accepts traffic from the internet, including the payment provider. Service-to-service arrows are private HTTP. No arrow is a shared database.

---

## 10. Recommended Implementation Order

Build in this order so each step can be exercised through the gateway before the next one starts. Extract one public prefix at a time if a monolith already exists; the repository currently has no application code, so this is also the greenfield order.

| Step | Deliver | Done when |
|---|---|---|
| 1 | Gateway + identity-service | Register, login, logout, profile, and admin users work. Protected routes reject missing tokens. A client cannot send `role` on register or forge `X-User-Role`. |
| 2 | catalog-service | Public catalog hides inactive products. Admin CRUD works. Delete of a product is still local until step 6; until then, block delete if you cannot yet ask ordering, and do not silently hard-delete. |
| 3 | ordering cart module | Cart CRUD uses catalog batch. Empty `GET /cart` does not insert a row. Totals use catalog prices. |
| 4 | ordering checkout, orders, payments | Checkout is idempotent. Stock reserve and local order/payment commit follow §7.4. Verify and webhook are idempotent. Customer cancel restores stock once and refunds a paid payment in the background if the provider fails. |
| 5 | review-service | Public list, create with delivered-purchase check, owner edit and delete. |
| 6 | Delete guards | Admin user delete and admin product delete use the internal calls in §7.9. Users with orders and products with order lines return `409 RESOURCE_IN_USE`. |
| 7 | Reservation reconciliation | Reserved rows older than 15 minutes are confirmed or released using §7.7. |

Do not start step 4 before catalog reserve/release is idempotent. A non-idempotent reserve will double-sell under client retries.

Within each service, keep the NestJS layout the project standard already describes: one module owns each table, modules export services rather than repositories, and HTTP handlers map to response DTOs. That is an implementation convention, not an extra service.

---

## 11. Open Questions and Assumptions

### Assumptions used so the design can be built

| # | Assumption |
|---|---|
| 1 | `api_doc.md` wins over `erd_tables.md` when a workflow is described in both. The important case is order status: payment verification or cash-on-delivery collection moves `pending → confirmed`. Fulfillment then moves `confirmed → preparing → out_for_delivery → delivered`. `confirmed → cancelled` exists and requires a refund. The ERD transition table omits the payment trigger and the `confirmed → cancelled` edge. |
| 2 | Refresh tokens are implemented, because the API response examples include `refreshToken` and defines `POST /auth/refresh`. Drop `refresh_tokens` and that route together if the team chooses short-lived access tokens only. |
| 3 | Idempotency for checkout and payment creation is a table in `ordering_db`. A Redis store inside ordering is equally valid. It is not shared with other services. |
| 4 | The access-token denylist is Redis, written by identity and read by the gateway. A MySQL table in `identity_db` is acceptable if the gateway can query identity on each request instead. Downstream business services do not each query identity on every call. |
| 5 | Deactivating a user revokes refresh tokens immediately. Access tokens already issued die within 15 minutes, or sooner if the gateway honors the per-user cutoff. The ERD has no session table; this cutoff is the smallest addition that satisfies `403 ACCOUNT_INACTIVE`. |
| 6 | `order_items.product_name`, `order_items.image_url`, `orders.stock_reservation_key`, and `reviews.author_name` are local copies required by separate databases. They are not new product features. |
| 7 | Name and image on an order are refreshed from catalog when the batch call succeeds, and the stored copies are used when it fails. `unit_price` is never refreshed. |
| 8 | Admin `GET /admin/orders?q=` calls identity only when `q` is not an order id. The match is on current email, which is what the API describes. |
| 9 | Provider failure after the order commits follows the narrative in §8.1: the order and the `pending` payment remain, and the client retries via `POST /orders/{orderId}/payments`. The error table also lists `502 PAYMENT_PROVIDER_ERROR` for that moment. Return `502` only when no payment row could be stored. When the row exists and the provider session failed, return the order and the pending payment as the narrative describes. |
| 10 | Internal fulfillment and cash-on-delivery collection are functions inside ordering, invoked by a private admin tool or command later. This document does not add public endpoints for them. |
| 11 | Synchronous calls are REST/JSON. gRPC and a message broker are omitted on purpose. The cross-service write volume is stock reserve/release and a handful of delete checks. |
| 12 | Identifiers stay unsigned 64-bit integers, as in the API. They are not converted to UUIDs. |
| 13 | Each service uses MySQL 8, as in `erd_tables.md`, not a different engine per service. Map duplicate-key errors from that engine to `409` where the API requires a conflict code. |

### Open questions

| # | Gap | Why it matters | Safe default until answered |
|---|---|---|---|
| 1 | `GET /profile` and `PATCH /profile` use `address`. `users` in the ERD has no `address` column. | Identity cannot persist the field without a column the ERD does not define. | Add `users.address VARCHAR(500) NULL` in `identity_db` only, owned by identity. Do not put addresses on orders except the separate `delivery_address` already defined for checkout. |
| 2 | `PATCH /orders/{orderId}` accepts `deliveryLatitude` and `deliveryLongitude`. ERD §4.6 states the CHECK constraints but the column list and the diagram omit the columns. | Ordering needs a place to store them. | Add nullable `delivery_latitude` and `delivery_longitude` on `orders`, with the CHECKs already written in the ERD. |
| 3 | No public or internal staff API moves an order through `preparing`, `out_for_delivery`, and `delivered`, or records cash collected on delivery. | Review eligibility and the status diagram cannot be operated from the published REST API alone. | Implement the transitions as an internal module. Do not expose them until a contract is added to `api_doc.md`. |
| 4 | `POST /payments/webhook` returns `401 INVALID_SIGNATURE`, which is not listed in the error-code table in §2.1. | Clients and the gateway need one code. | Keep `401` and the code `INVALID_SIGNATURE` exactly as §9.4 writes it. |
| 5 | How fast a deactivated user's existing access token must stop working. | The JWT lifetime is 15 minutes and the ERD does not store access tokens. | Gateway cutoff described in assumption 5. |
| 6 | `api_requirements.md` and `erd.md` are not in the repository. | A rule that exists only in those files is invisible to this design. | Treat `api_doc.md` and `erd_tables.md` as complete. If a missing file is added later, update this document rather than inventing the rule. |

### Consistency the team should expect

| Read | What the caller can observe |
|---|---|
| Cart price and stock | Live from catalog at request time. Not reserved. |
| Checkout | Stock is held in catalog before the order row exists. A crash in between is repaired within 15 minutes by §7.7. |
| Order name and image | Current catalog values when catalog is up; checkout copies otherwise. |
| Order price | Always the checkout snapshot. |
| Payment status on the order | Immediate. Payment and order rows share `ordering_db`. |
| Review eligibility | Asked at create time. A review is not granted by an event arriving later. |
| Product or user hard-delete | Dependent cart lines and reviews are removed by synchronous calls before the parent row is deleted. A failed last step is safe to retry. |
