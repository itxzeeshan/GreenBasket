// Business logic lives here
// This file imports models, never routes.

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import User from "../users/user.model.js";
import Profile from "../users/profile.model.js";
import { HttpError } from "../../shared/httpError.js";
import { config } from "../../shared/config.js";

const OTP_TTL_MS = 10 * 60 * 1000; // OTP valid for 10 minutes

const notImplemented = (name) => {
  throw new Error(`${name} is not implemented yet`);
};

export async function registerUser({ email, password, role, displayName }) {
  const normalizedEmail = String(email).toLowerCase().trim();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) throw new HttpError(409, "Email already registered");

  const passwordHash = await bcrypt.hash(password, 10);
  const otp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = await bcrypt.hash(otp, 10);

  let user;
  try {
    user = await User.create({
      email: normalizedEmail,
      passwordHash,
      role,
      isVerified: false,
      otpHash,
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
    });
  } catch (err) {
    // two requests at the same moment: the unique index catches the duplicate
    if (err.code === 11000)
      throw new HttpError(409, "Email already registered");
    throw err;
  }

  try {
    await Profile.create({
      userId: user._id,
      displayName: displayName?.trim() || normalizedEmail.split("@")[0],
    });
  } catch (err) {
    await User.deleteOne({ _id: user._id }); // no user without a profile
    throw err;
  }

  if (config.nodeEnv === "development") {
    console.log(`[DEV] OTP for ${normalizedEmail}: ${otp}`);
  }

  return { userId: user._id, otp };
}

// Creates a short-lived access token and a longer-lived refresh token
function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtAccessExpiry },
  );
  const refreshToken = jwt.sign(
    { sub: user._id.toString() },
    config.jwtSecret,
    { expiresIn: config.jwtRefreshExpiry },
  );
  return { accessToken, refreshToken };
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    config.jwtSecret,
    { algorithm: "HS256", expiresIn: config.jwtAccessExpiry },
  );
}

export async function verifyOtp({ email, otp }) {
  notImplemented("verifyOtp"); // returns { verified: true }, 400 on bad/expired OTP
}

export async function loginUser({ email, password }) {
  if (!email || !password)
    throw new HttpError(400, "Email and password are required");

  const normalizedEmail = String(email).toLowerCase().trim();

  // passwordHash may be hidden by the schema, so we select it explicitly
  const user = await User.findOne({ email: normalizedEmail }).select(
    "+passwordHash",
  );

  // same message for wrong email and wrong password (prevents enumeration)
  if (!user) throw new HttpError(401, "Invalid credentials");

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) throw new HttpError(401, "Invalid credentials");

  // checked only after the password is correct
  if (!user.isVerified) throw new HttpError(403, "Email not verified");

  const profile = await Profile.findOne({ userId: user._id });

  const { accessToken, refreshToken } = issueTokens(user);

  // store only a hash of the refresh token, never the token itself
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await user.save();

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
      displayName: profile?.displayName ?? user.email.split("@")[0],
    },
  };
}

export async function refreshAccessToken(refreshToken) {
  notImplemented("refreshAccessToken"); // { accessToken, refreshToken? }, 401 invalid
}

export async function logoutUser(userId) {
  notImplemented("logoutUser"); // clears refresh hash
}

export async function getMe(userId) {
  notImplemented("getMe"); // { user, profile }, 404 if missing
}
