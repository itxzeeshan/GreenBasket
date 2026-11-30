// Business logic lives here. Real bodies come in later sub-chapters.
// This file imports models, never routes.

const notImplemented = (name) => {
  throw new Error(`${name} is not implemented yet`);
};

export async function registerUser({ email, password, role, displayName }) {
  notImplemented("registerUser"); // returns { userId, otp? }, 409 on duplicate email
}

export async function verifyOtp({ email, otp }) {
  notImplemented("verifyOtp"); // returns { verified: true }, 400 on bad/expired OTP
}

export async function loginUser({ email, password }) {
  notImplemented("loginUser"); // { accessToken, refreshToken, user }, 401 bad creds, 403 unverified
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
