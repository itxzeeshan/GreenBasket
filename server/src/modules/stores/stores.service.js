import { HttpError } from "../../shared/httpError.js";

// Only these fields may be changed through PATCH.
// userId, _id, slug etc. are NOT here, so they can never be overwritten.
const ALLOWED_FIELDS = ["name", "description", "address"];

// Takes an already-loaded store document and applies the allowed changes
export async function updateStore(store, payload) {
  for (const key of ALLOWED_FIELDS) {
    // Skip fields that were not sent
    if (payload[key] === undefined) continue;

    if (typeof payload[key] !== "string") {
      throw new HttpError(400, `${key} must be a string`);
    }
    store[key] = payload[key];
  }

  // Mongoose validates and saves the document, returns the updated one
  return store.save();
}
