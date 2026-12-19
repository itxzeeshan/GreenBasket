# GreenBasket Authorization Matrix

> Spec first, code second. Every guard (`requireAuth`, `requireRole`, ownership checks) must match a row in this table.
> Status column: **done** = implemented, **planned** = coming in a later chapter.

## 1. Purpose

GreenBasket uses two separate layers of access control:

- **Authentication (authn)** answers "who are you?" A valid JWT access token proves the identity of `req.user`.
- **Authorization (authz)** answers "what may you do?" It has two parts: the **role** (`vendor` / `customer`) and **ownership** (does this user own the object whose id is in the URL or body?).

Authn alone is not enough. Without ownership checks, any logged-in vendor could edit any other vendor's store (IDOR / BOLA). The ownership chain between collections is documented in [erd.md](./erd.md): `User -> Store -> Product`, `User -> CartItem`, `User -> Order`, and `Order.orderItems -> Store`.

## 2. Roles

| Role      | Capabilities summary                       |
| --------- | ------------------------------------------ |
| vendor    | Own store, own products, own vendor orders |
| customer  | Cart, checkout, own orders                 |
| anonymous | Public catalogue only (Ch 14)              |

## 3. Master matrix

| Action           | Route                       | Status          | Authn          | Role     | Ownership / scope                | Deny status |
| ---------------- | --------------------------- | --------------- | -------------- | -------- | -------------------------------- | ----------- |
| Health           | `GET /health`               | done            | none           | -        | -                                | -           |
| Register         | `POST /api/auth/register`   | done            | none           | -        | -                                | -           |
| Verify OTP       | `POST /api/auth/verify-otp` | done            | none           | -        | -                                | -           |
| Login            | `POST /api/auth/login`      | done            | none           | -        | -                                | -           |
| Refresh          | `POST /api/auth/refresh`    | done            | refresh cookie | -        | -                                | 401         |
| Logout           | `POST /api/auth/logout`     | done            | none           | -        | -                                | -           |
| Me               | `GET /api/auth/me`          | done            | JWT            | any      | self                             | 401         |
| Patch store      | `PATCH /api/stores/:id`     | planned         | JWT            | vendor   | `store.userId = req.user.id`     | 403         |
| Create store     | `POST /api/stores`          | planned (Ch 9)  | JWT            | vendor   | one store per user               | 403         |
| Create product   | `POST /api/products`        | planned         | JWT            | vendor   | `product.storeId` = own store    | 403         |
| Patch product    | `PATCH /api/products/:id`   | planned         | JWT            | vendor   | via store chain                  | 403         |
| Public catalogue | `GET /api/products`         | planned (Ch 14) | optional       | -        | published only                   | -           |
| Get cart         | `GET /api/cart`             | planned         | JWT            | customer | `cart.userId = req.user.id`      | 403         |
| Checkout         | `POST /api/checkout`        | planned         | JWT            | customer | own cart                         | 403         |
| Vendor orders    | `GET /api/vendor/orders`    | planned         | JWT            | vendor   | `order.storeId` -> own store     | 403         |
| Customer orders  | `GET /api/orders/my`        | planned         | JWT            | customer | `order.customerId = req.user.id` | 403         |

## 4. Check types glossary

| Type      | Meaning                                                                                |
| --------- | -------------------------------------------------------------------------------------- |
| none      | Public route, no guard                                                                 |
| JWT       | `requireAuth` middleware validates the access token                                    |
| role      | `requireRole(...)` checks `req.user.role`                                              |
| ownership | DB lookup chain, for example `assertStoreOwner(storeId, req.user.id)`                  |
| scope     | Query filter such as `{ userId: req.user.id }`, so other users' data is never returned |

## 5. IDOR test checklist

- [ ] Vendor B `PATCH` Vendor A store -> 403
- [ ] Vendor B `PATCH` Vendor A product -> 403 (Ch 11)
- [ ] Customer A `GET` Customer B cart -> 403 (Ch 16)

Rerun this checklist after every chapter that adds a mutating route (`PATCH` / `DELETE`).

## 6. HTTP status rules

- **400** - invalid input (missing or malformed fields).
- **401** - not authenticated: missing, invalid, or expired token. The client may try a refresh once.
- **403** - authenticated but not allowed: wrong role or wrong owner. The client must **not** refresh on 403.
- **404** - resource does not exist.

Wrong owner is always **403**, never 401. The user is authenticated, and a 401 would wrongly trigger the client refresh loop.

## 7. Cross-check with erd.md

Field names in this matrix must match the schemas: `userId`, `storeId`, `customerId`. If a schema field is named differently, fix the matrix (or the ERD) before writing middleware.

## Chapter 11: Products

| Action                 | Role   | Check                    |
| ---------------------- | ------ | ------------------------ |
| `POST /products`       | vendor | auth + resolve store     |
| `GET /vendor/products` | vendor | auth + store scope       |
| `PATCH /products/:id`  | vendor | auth + product ownership |
| `DELETE /products/:id` | vendor | auth + product ownership |

### Notes

- **Resolve store:** the vendor's store is looked up from the logged-in user
  (`Store.findOne({ userId: req.user.id })`). The client never sends `storeId`
  in the request body, so a vendor cannot create a product in someone else's store.
- **Store scope:** `GET /vendor/products` returns only products whose `storeId`
  matches the vendor's own store.
- **Product ownership:** load the product by `:id`, then check that
  `product.storeId` belongs to the logged-in vendor's store.
  If not, respond with `403`. If the product does not exist, respond with `404`.
- **Failure codes:** `401` = not logged in, `403` = wrong role or not the owner,
  `404` = product or store not found.
- **IDOR test (Postman):** Vendor B sends `PATCH` and `DELETE` on Vendor A's
  product and must get `403`.
