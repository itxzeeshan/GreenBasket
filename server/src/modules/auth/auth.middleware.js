// requireAuth: verifies Bearer JWT and sets req.user. Implemented in a later sub-chapter.
export function requireAuth(req, res, next) {
  // TODO: read Authorization header, jwt.verify, set req.user = { id, role }
  return res.status(501).json({ message: "Not implemented" });
}

// Validators live in auth.schema.js; re-exported so routes can import from one place.
export {
  validateRegister,
  validateLogin,
  validateVerifyOtp,
} from "./auth.schema.js";
