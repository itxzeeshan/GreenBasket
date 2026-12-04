// server/src/shared/config.js
// Single source of truth for environment variables.
// Fails fast if MONGODB_URI is missing or malformed.

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri || mongoUri.trim() === "") {
  throw new Error(
    "Missing required environment variable: MONGODB_URI. " +
      "Copy server/.env.example to server/.env and fill it in.",
  );
}

if (
  !mongoUri.startsWith("mongodb://") &&
  !mongoUri.startsWith("mongodb+srv://")
) {
  throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://");
}

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error(
    "JWT_SECRET is required and must be at least 32 characters. Add it to server/.env.",
  );
}

export const config = Object.freeze({
  mongoUri,
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret,
  jwtAccessExpiry: process.env.JWT_ACCESS_EXPIRY || "15m",
  jwtRefreshExpiry: process.env.JWT_REFRESH_EXPIRY || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  refreshCookieMaxAgeMs:
    Number(process.env.REFRESH_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000,
});
