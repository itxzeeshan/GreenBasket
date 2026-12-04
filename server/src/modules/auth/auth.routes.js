import { Router } from "express";
import {
  requireAuth,
  validateRegister,
  validateVerifyOtp,
  validateLogin,
} from "./auth.middleware.js";

import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutByRefreshToken,
  logoutUser,
  verifyOtp,
  getMe,
} from "./auth.service.js";
import { HttpError } from "../../shared/httpError.js";
import { config } from "../../shared/config.js";

const router = Router();

const REFRESH_COOKIE = "refreshToken";

// Base options shared by set and clear (path must match or the browser keeps the cookie)
const refreshCookieBase = {
  httpOnly: true, // JavaScript cannot read it, so XSS cannot steal it
  secure: config.nodeEnv === "production", // HTTPS only in production
  sameSite: "lax",
  path: "/api/auth", // sent only to auth routes
};

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE, token, {
    ...refreshCookieBase,
    maxAge: config.refreshCookieMaxAgeMs,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, refreshCookieBase);
}

const registerHandler = async (req, res) => {
  try {
    const { userId, otp } = await registerUser(req.body);

    const body = {
      message: "Registration successful. Verify your email with OTP.",
      userId,
    };
    if (config.nodeEnv === "development") body.otp = otp; // never in production

    return res.status(201).json(body);
  } catch (err) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error("register failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const verifyOtpHandler = async (req, res) => {
  try {
    const result = await verifyOtp(req.body?.email, req.body?.otp);
    return res.status(200).json(result);
  } catch (err) {
    return sendError(res, err, "verify-otp");
  }
};

const loginHandler = async (req, res) => {
  try {
    const { accessToken, refreshToken, user } = await loginUser(req.body);
    setRefreshCookie(res, refreshToken);
    return res.status(200).json({ accessToken, user }); // no refreshToken in the body
  } catch (err) {
    return sendError(res, err, "login");
  }
};

function sendError(res, err, label) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(`${label} failed:`, err);
  return res.status(500).json({ message: "Internal server error" });
}

const refreshHandler = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await refreshAccessToken(
      req.cookies?.[REFRESH_COOKIE], // read from the cookie, not the body
    );
    setRefreshCookie(res, refreshToken); // rotation: the old cookie is replaced
    return res.status(200).json({ accessToken });
  } catch (err) {
    clearRefreshCookie(res); // drop a stale or invalid cookie
    return sendError(res, err, "refresh");
  }
};

const logoutHandler = async (req, res) => {
  try {
    await logoutByRefreshToken(req.cookies?.[REFRESH_COOKIE]);
    clearRefreshCookie(res);
    return res.status(200).json({ message: "Logged out" });
  } catch (err) {
    return sendError(res, err, "logout");
  }
};

const meHandler = async (req, res) => {
  try {
    const result = await getMe(req.user.id);
    return res.status(200).json(result);
  } catch (err) {
    return sendError(res, err, "me");
  }
};

router.post("/register", validateRegister, registerHandler);
router.post("/verify-otp", validateVerifyOtp, verifyOtpHandler);

router.post("/login", validateLogin, loginHandler);
router.post("/refresh", refreshHandler);
router.post("/logout", logoutHandler);
router.get("/me", requireAuth, meHandler);

export default router;
