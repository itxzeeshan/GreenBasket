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
  const accessToken = signAccessToken(user);
  return accessToken;
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    config.jwtSecret,
    { algorithm: "HS256", expiresIn: config.jwtAccessExpiry },
  );
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function issueRefreshToken(user) {
  const refreshToken = jwt.sign(
    { sub: user._id.toString(), typ: "refresh", jti: crypto.randomUUID() },
    config.jwtSecret,
    { algorithm: "HS256", expiresIn: config.jwtRefreshExpiry },
  );
  await User.updateOne(
    { _id: user._id },
    { $set: { refreshTokenHash: hashToken(refreshToken) } },
  );
  return refreshToken;
}

export async function verifyOtp(email, otp) {
  // 1. Validate input: email string, otp exactly 6 digits
  if (!email || typeof email !== "string" || !otp || typeof otp !== "string") {
    throw new HttpError(400, "email and otp are required");
  }
  if (!/^\d{6}$/.test(otp)) {
    throw new HttpError(400, "otp must be a 6-digit number");
  }

  // 2. Find user (register jis tarah email save karta hai, wahi normalize karo)
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw new HttpError(404, "Email not found");

  // 3. Already verified -> idempotent success
  if (user.isVerified) {
    return { message: "Email already verified", verified: true };
  }

  // 4. OTP must exist and must not be expired
  if (!user.otpHash || !user.otpExpiresAt) {
    throw new HttpError(400, "No OTP found, please register again");
  }
  if (user.otpExpiresAt.getTime() < Date.now()) {
    throw new HttpError(400, "OTP expired");
  }

  // 5. Compare OTP with stored hash
  const ok = await bcrypt.compare(otp, user.otpHash);
  if (!ok) throw new HttpError(400, "Invalid OTP"); // 400, not 401

  // 6. Mark verified and clear OTP fields
  await User.updateOne(
    { _id: user._id },
    { $set: { isVerified: true }, $unset: { otpHash: "", otpExpiresAt: "" } },
  );

  return { message: "Email verified successfully", verified: true };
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

  const accessToken = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user);

  return {
    accessToken,
    refreshToken, // the route puts this in a cookie, it is NOT sent in the JSON body
    user: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      displayName: profile?.displayName ?? null,
    },
  };
}

export async function refreshAccessToken(refreshToken) {
  if (!refreshToken || typeof refreshToken !== "string") {
    throw new HttpError(401, "Unauthorized");
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, config.jwtSecret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new HttpError(401, "Unauthorized"); // bad signature or expired
  }
  if (payload.typ !== "refresh") throw new HttpError(401, "Unauthorized");

  const user = await User.findById(payload.sub);
  if (!user || !user.refreshTokenHash) throw new HttpError(401, "Unauthorized");

  const presented = Buffer.from(hashToken(refreshToken));
  const stored = Buffer.from(user.refreshTokenHash);
  if (
    presented.length !== stored.length ||
    !crypto.timingSafeEqual(presented, stored)
  ) {
    throw new HttpError(401, "Unauthorized"); // old or revoked token
  }

  // Rotation: new refresh token replaces the stored hash, old one stops working
  const newRefreshToken = await issueRefreshToken(user);
  return { accessToken: signAccessToken(user), refreshToken: newRefreshToken };
}

// Logout via the refresh cookie, so it works even when the access token has expired
export async function logoutByRefreshToken(refreshToken) {
  if (!refreshToken) return; // nothing to revoke
  try {
    const payload = jwt.verify(refreshToken, config.jwtSecret, {
      algorithms: ["HS256"],
    });
    if (payload.typ === "refresh") await logoutUser(payload.sub);
  } catch {
    // invalid or expired token: there is nothing left to revoke
  }
}

export async function logoutUser(userId) {
  await User.updateOne({ _id: userId }, { $unset: { refreshTokenHash: "" } });
}

export async function getMe(userId) {
  // select() sirf safe fields laata hai, so passwordHash/refreshTokenHash/otp kabhi nahi aate
  const user = await User.findById(userId).select("email role isVerified");
  if (!user) throw new HttpError(401, "Unauthorized"); // token valid but user deleted

  const profile = await Profile.findOne({ userId: user._id });

  return {
    user: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
    profile: {
      displayName: profile?.displayName ?? null,
      phone: profile?.phone ?? null,
      avatarUrl: profile?.avatarUrl ?? null,
    },
  };
}
