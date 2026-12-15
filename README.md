# GreenBasket

Multi-vendor local grocery marketplace — MERN stack.

## Structure

The repo is split into two top-level folders, one per process — each with its own dependencies, config, and lifecycle:

- `server/` — Express API
- `client/` — React (Vite) frontend

## Run locally

Terminal 1 — API (port 5000):
cd server && npm install && npm run dev

Terminal 2 — Client (port 5173):
cd client && npm install && npm run dev

Open http://localhost:5173 — Home page should show API status ok.

### API

Health check: http://localhost:5000/health
cp client/.env.example client/.env

Requirements:

- MongoDB running (or Atlas reachable)
- `server/.env` with a valid `MONGODB_URI` (copy it from `server/.env.example`)
- The server will not start if the database connection fails

Health check: GET http://localhost:5000/health
Response includes `db: connected` when MongoDB is reachable.

### API endpoints

| Method | Path                   | Description                |
| ------ | ---------------------- | -------------------------- |
| GET    | `/health`              | Server and database status |
| POST   | `/api/auth/register`   | Create account             |
| POST   | `/api/auth/verify-otp` | Verify email with OTP      |
| POST   | `/api/auth/login`      | Get tokens                 |
| POST   | `/api/auth/refresh`    | Refresh access token       |
| POST   | `/api/auth/logout`     | Log out                    |
| GET    | `/api/auth/me`         | Current user and profile   |

## Stores API

Base path: `/api/stores`. All routes need `Authorization: Bearer <accessToken>` and the **vendor** role.
Customers get `403`, requests without a valid token get `401`.

### POST /api/stores

Creates the authenticated vendor's store. One store per vendor.

- **Role:** vendor
- **Body:**

  ```json
  {
    "name": "Test Shop",
    "description": "Local greens",
    "address": "1 Market St",
    "logoUrl": "https://example.com/logo.png"
  }
  ```

  Only `name` is required (max 80 characters). `logoUrl` must be a valid URL if sent.
  `userId` and `slug` are set by the server. Sending `userId` returns `400`.

- **Responses:**
  - `201` `{ "store": { ... } }` store created
  - `400` `{ "errors": { "field": "message" } }` invalid body
  - `401` missing or invalid token
  - `403` caller is not a vendor
  - `409` `{ "message": "You already have a store" }` this vendor already has a store (duplicate create)

### GET /api/stores/me

Returns the authenticated vendor's own store. The store is found by the `userId` in the JWT, so there is no id in the URL.

- **Role:** vendor
- **Responses:**
  - `200` `{ "store": { ... } }`
  - `401` missing or invalid token
  - `403` caller is not a vendor
  - `404` `{ "message": "Store not found" }` the vendor has not created a store yet

A `404` here is not an error. The client treats it as "start onboarding" (Chapter 10).

### PATCH /api/stores/:id

Partially updates a store. Only the owner may update it.

- **Role:** vendor, and must own the store (`assertStoreOwner`)
- **Body:** any of `name`, `description`, `address`, `logoUrl`. An empty body is rejected.
  `userId`, `slug` and `_id` cannot be changed.
- **Responses:**
  - `200` `{ "store": { "id", "name", "slug", "description", "address", "logoUrl", "updatedAt" } }`
  - `400` invalid fields, or `{ "message": "No fields to update" }`
  - `401` missing or invalid token
  - `403` the store belongs to another vendor (or the caller is not a vendor)
  - `404` invalid id format or store not found

## Vendor onboarding (Chapter 10)

A vendor must create a shop before using the vendor portal. The client enforces this with a redirect guard in `VendorLayout`. This is a UX guard only. The server still enforces role and ownership on every request (Chapter 8).

### Fresh vendor path

1. Register as a vendor and verify the OTP.
2. Log in and open `/vendor`.
3. `VendorLayout` calls `GET /api/stores/me`. A 404 means no shop yet, so the vendor is redirected to `/vendor/open-shop`.
4. The vendor fills in the "Open your shop" form (`POST /api/stores`).
5. After a 201 response the client refetches `GET /api/stores/me`, then navigates to `/vendor`.
6. The gate now passes and the vendor can use the portal. Shop details can be edited later at `/vendor/settings` (`PATCH /api/stores/:id`).

### Gate behaviour

Two layers protect the vendor routes:

| Layer | Component                        | What it checks                             | If it fails                                                 |
| ----- | -------------------------------- | ------------------------------------------ | ----------------------------------------------------------- |
| 1     | `ProtectedRoute` (roles: vendor) | User is logged in and has the vendor role  | Logged out: redirect to `/login`. Customer: redirect to `/` |
| 2     | `VendorLayout`                   | Vendor owns a store (`GET /api/stores/me`) | 404: redirect to `/vendor/open-shop`                        |

Details of the store gate:

- `/vendor/open-shop` skips the store check, so a storeless vendor can stay on the form (no redirect loop).
- Every other `/vendor/*` page waits for the check and shows "Checking your shop..." instead of flashing gated content.
- Redirects use `replace: true`, so the Back button does not trap the user in a loop.
- Once a store is found, the result is remembered in the layout and the API is not called again while navigating between vendor pages.
- `401` redirects to `/login`. Any other error (network, server) shows a message with a Retry button.

### Routes

| Path                | Component       | Store required | Notes                                                                        |
| ------------------- | --------------- | -------------- | ---------------------------------------------------------------------------- |
| `/vendor/open-shop` | `OpenShop`      | No             | Create shop form. 409 means the vendor already has a shop (link to settings) |
| `/vendor`           | `VendorHome`    | Yes            | Dashboard placeholder                                                        |
| `/vendor/settings`  | `StoreSettings` | Yes            | Loads the store, saves with PATCH                                            |
| `/vendor/products`  | Stub            | Yes            | "Products in Chapter 12"                                                     |

All `/vendor/*` routes sit inside `ProtectedRoute` (vendor role) and `VendorLayout` (header, navigation, logout).

### API calls used by the client

| Helper (`api/stores.js`) | Request                 | Used by                                            |
| ------------------------ | ----------------------- | -------------------------------------------------- |
| `getMyStore()`           | `GET /api/stores/me`    | Layout gate, `StoreSettings`, `OpenShop` (refetch) |
| `createStore(data)`      | `POST /api/stores`      | `OpenShop`                                         |
| `updateStore(id, data)`  | `PATCH /api/stores/:id` | `StoreSettings`                                    |

### Manual test checklist

- Fresh vendor opens `/vendor/products` and ends on `/vendor/open-shop`.
- Fresh vendor stays on open-shop (no loop).
- Creating a shop leads to `/vendor` without typing a URL.
- Seed vendor (has a store) skips open-shop.
- Customer opening `/vendor` is redirected to `/`.
- Settings changes survive a hard refresh.

### Seed database

npm run seed # from server/

Creates test vendors, stores, and products. See docs/erd.md for entity list.
Test credentials: vendor-a@test.local / Password123! (if documented)

```bash
cd server && npm install && npm run dev
```

```bash
cd client && npm install && npm run dev
```

## Environment setup

### Server

cp server/.env.example server/.env

# Edit server/.env — set MONGODB_URI to your local or Atlas connection string

### Client

cp client/.env.example client/.env

# Default VITE_API_URL=http://localhost:5000

## Author

Zeeshan Razzaq — course project
