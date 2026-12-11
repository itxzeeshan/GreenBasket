// Validation for store request bodies.
// Each validator returns { errors, data }:
// - errors: { field: message } (empty object means valid)
// - data: only the allowed, trimmed fields (unknown keys are dropped)

const MAX_NAME_LENGTH = 80;

function validateFields(body, { requireName }) {
  const errors = {};
  const data = {};

  // userId must never come from the client (IDOR risk)
  if (body.userId !== undefined) {
    errors.userId = "userId cannot be set or changed";
  }

  // name
  if (body.name !== undefined || requireName) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) errors.name = "Name is required";
    else if (name.length > MAX_NAME_LENGTH)
      errors.name = `Name must be at most ${MAX_NAME_LENGTH} characters`;
    else data.name = name;
  }

  // description and address are optional strings (address stays a string for the MVP)
  for (const key of ["description", "address"]) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== "string") errors[key] = `${key} must be a string`;
    else data[key] = body[key].trim();
  }

  // logoUrl is optional, but if present it must be a valid URL (no binary data)
  if (body.logoUrl !== undefined) {
    if (typeof body.logoUrl !== "string") {
      errors.logoUrl = "logoUrl must be a string";
    } else if (body.logoUrl.trim() !== "") {
      try {
        new URL(body.logoUrl.trim());
        data.logoUrl = body.logoUrl.trim();
      } catch {
        errors.logoUrl = "logoUrl must be a valid URL";
      }
    }
  }

  return { errors, data };
}

// POST: name is required
export function validateCreateStore(body = {}) {
  return validateFields(body, { requireName: true });
}

// PATCH: every field is optional (partial update)
export function validateUpdateStore(body = {}) {
  return validateFields(body, { requireName: false });
}
