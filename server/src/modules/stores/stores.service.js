import { HttpError, sendError } from "../../shared/httpError.js";
import storeModel from "./store.model.js";

// Turns "Maya's Market!" into "mayas-market"
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "") // drop apostrophes and quotes
    .replace(/[^a-z0-9]+/g, "-") // everything else becomes a dash
    .replace(/^-+|-+$/g, ""); // no dash at the start or end
}

// Slugs must be unique, so add -2, -3 ... if the base slug is taken
async function generateUniqueSlug(name) {
  const base = slugify(name) || "store";
  let slug = base;
  let counter = 2;

  while (await Store.exists({ slug })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}
// Only these fields may be changed through PATCH.
// userId, _id, slug etc. are NOT here, so they can never be overwritten.
const ALLOWED_FIELDS = ["name", "description", "address"];

import Store from "./store.model.js";

export async function createStore(userId, data) {
  // One store per vendor
  const existing = await Store.findOne({ userId });
  if (existing) {
    throw new HttpError(409, "You already have a store");
  }

  // The slug is always generated on the server, never taken from the client
  const slug = await generateUniqueSlug(data.name);

  try {
    return await Store.create({ ...data, slug, userId });
  } catch (err) {
    // E11000 means a unique index was hit. Check WHICH one it was.
    if (err.code === 11000) {
      if (err.keyPattern?.userId) {
        throw new HttpError(409, "You already have a store");
      }
      // Another store grabbed the same slug at the same moment
      throw new HttpError(409, "Store name is taken, please try again");
    }
    throw err;
  }
}

// Returns the vendor's store, or null if they have not opened one yet.
// It does NOT throw when nothing is found; the route decides the status.
export async function getStoreByUserId(userId) {
  return Store.findOne({ userId });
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
