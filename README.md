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
