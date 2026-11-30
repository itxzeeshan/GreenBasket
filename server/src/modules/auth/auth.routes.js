import { Router } from "express";
import {
  requireAuth,
  validateRegister,
  validateVerifyOtp,
  validateLogin,
} from "./auth.middleware.js";

const router = Router();

const notImplemented = (req, res) =>
  res.status(501).json({ message: "Not implemented" });

// Handlers (registerHandler, ...) are written in later sub-chapters.
const registerHandler = notImplemented;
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
