// Validators for product request bodies. They return field errors, never throw.

const UNITS = ["kg", "g", "l", "ml", "piece", "dozen", "pack"]; // keep in sync with the Product model enum

function checkCommon(body, errors, { partial }) {
  // For PATCH (partial) a field is only checked if it was sent
  const has = (key) => body[key] !== undefined;

  if (!partial || has("name")) {
    if (typeof body.name !== "string" || body.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }
  }

  if (!partial || has("price")) {
    if (typeof body.price !== "number" || !(body.price > 0)) {
      errors.price = "Price must be a number greater than 0.";
    }
  }

  if (!partial || has("stock")) {
    if (!Number.isInteger(body.stock) || body.stock < 0) {
      errors.stock = "Stock must be a whole number, 0 or more.";
    }
  }

  if (!partial || has("unit")) {
    if (!UNITS.includes(body.unit)) {
      errors.unit = `Unit must be one of: ${UNITS.join(", ")}.`;
    }
  }
}

export function validateCreateProduct(body) {
  const errors = {};
  checkCommon(body ?? {}, errors, { partial: false });
  return errors; // empty object = valid
}

export function validateUpdateProduct(body) {
  const errors = {};
  const data = body ?? {};
  if (Object.keys(data).length === 0) {
    errors.body = "Send at least one field to update.";
  }
  checkCommon(data, errors, { partial: true });
  return errors;
}
