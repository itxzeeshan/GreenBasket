import { HttpError } from "../../shared/httpError.js";

// Only these fields may be changed through PATCH.
// userId, _id, slug etc. are NOT here, so they can never be overwritten.
const ALLOWED_FIELDS = ["name", "description", "address"];

// Stub: implemented in 9.9 (one store per vendor rule)
export async function createStore(userId, data) {
  throw new HttpError(501, "createStore not implemented yet");
}

// Stub: implemented in 9.10 (scoped query by userId)
export async function getStoreByUserId(userId) {
  throw new HttpError(501, "getStoreByUserId not implemented yet");
}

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
