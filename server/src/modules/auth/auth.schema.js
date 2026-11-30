// Validates req.body. Manual checks, no library.

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function reject(res, errors) {
  return res.status(400).json({ errors });
}

export function validateRegister(req, res, next) {
  const { email, password, role } = req.body ?? {};
  const errors = [];
  if (!EMAIL_RE.test(email ?? "")) errors.push("Valid email is required");
  if (typeof password !== "string" || password.length < 8)
    errors.push("Password must be at least 8 characters");
  if (!["vendor", "customer"].includes(role))
    errors.push("Role must be vendor or customer");
  if (errors.length) return reject(res, errors);
  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body ?? {};
  const errors = [];
  if (!email) errors.push("Email is required");
  if (!password) errors.push("Password is required");
  if (errors.length) return reject(res, errors);
  next();
}

export function validateVerifyOtp(req, res, next) {
  const { email, otp } = req.body ?? {};
  const errors = [];
  if (!email) errors.push("Email is required");
  if (!/^\d{6}$/.test(String(otp ?? ""))) errors.push("OTP must be 6 digits");
  if (errors.length) return reject(res, errors);
  next();
}
