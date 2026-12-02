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
  logoutUser,
  verifyOtp,
  getMe,
} from "./auth.service.js";
import { HttpError } from "../../shared/httpError.js";
import { config } from "../../shared/config.js";

const router = Router();

const notImplemented = (req, res) =>
  res.status(501).json({ message: "Not implemented" });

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
    const result = await loginUser(req.body); // { accessToken, refreshToken, user }
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error("login failed:", err);
    return res.status(500).json({ message: "Internal server error" });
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
    const result = await refreshAccessToken(req.body?.refreshToken);
    return res.status(200).json(result);
  } catch (err) {
    return sendError(res, err, "refresh");
  }
};

const logoutHandler = async (req, res) => {
  try {
    await logoutUser(req.user.id);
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
router.post("/logout", requireAuth, logoutHandler);
router.get("/me", requireAuth, meHandler);

export default router;
