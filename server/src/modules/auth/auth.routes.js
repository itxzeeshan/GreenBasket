import { Router } from "express";
import {
  requireAuth,
  validateRegister,
  validateVerifyOtp,
  validateLogin,
} from "./auth.middleware.js";

import { registerUser } from "./auth.service.js";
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
const verifyOtpHandler = notImplemented;
const loginHandler = notImplemented;
const refreshHandler = notImplemented;
const logoutHandler = notImplemented;
const meHandler = notImplemented;

router.post("/register", validateRegister, registerHandler);
router.post("/verify-otp", validateVerifyOtp, verifyOtpHandler);
router.post("/login", validateLogin, loginHandler);
router.post("/refresh", refreshHandler);
router.post("/logout", requireAuth, logoutHandler);
router.get("/me", requireAuth, meHandler);

export default router;
