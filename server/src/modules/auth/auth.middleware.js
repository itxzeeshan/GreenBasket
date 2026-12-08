import jwt from "jsonwebtoken";
// Same config import style jo auth.service.js mein use ho raha hai
import { config } from "../../shared/config.js";

export function requireAuth(req, res, next) {
  // 1. Read the Authorization header
  const header = req.headers.authorization;

  // 2. Missing or not "Bearer <token>" -> 401 and stop the chain
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // 3. Extract the token string
  const token = header.slice(7).trim();

  try {
    // 4. Verify signature and expiry (expired/invalid both throw)
    const payload = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    });

    // 5. A refresh token must never work as an access token
    if (payload.typ === "refresh") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // 6. Attach the user to the request and continue
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    // TokenExpiredError and JsonWebTokenError both land here
    return res.status(401).json({ message: "Unauthorized" });
  }
}

// Factory: requireRole("vendor") returns a middleware function.
// ...roles collects every argument into an array, e.g. requireRole("vendor", "customer").
export function requireRole(...roles) {
  return (req, res, next) => {
    // requireAuth must run first, otherwise req.user does not exist
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Authenticated, but the role is not allowed: 403, not 401
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Role matches: continue to the next middleware or handler
    next();
  };
}

// Validators live in auth.schema.js; re-exported so routes can import from one place.
export {
  validateRegister,
  validateLogin,
  validateVerifyOtp,
} from "./auth.schema.js";
