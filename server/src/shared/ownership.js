import mongoose from "mongoose";
import Store from "../modules/stores/store.model.js";
import productModel from "../modules/products/product.model.js";
import { HttpError, sendError } from "./httpError.js";

// Loads the store and makes sure it belongs to the given user.
// Returns the store document so the handler does not need to query again.
export async function assertStoreOwner(storeId, userId) {
  // Malformed ids (e.g. "abc") would make findById throw a CastError,
  // so we reject them first and treat them as "not found"
  if (!mongoose.isValidObjectId(storeId)) {
    throw new HttpError(404, "Store not found");
  }

  const store = await Store.findById(storeId);

  // The store does not exist at all
  if (!store) {
    throw new HttpError(404, "Store not found");
  }

  // The store exists but belongs to someone else.
  // toString() is needed because ObjectIds cannot be compared with !==
  if (store.userId.toString() !== userId.toString()) {
    throw new HttpError(403, "Forbidden");
  }

  return store;
}

// Express middleware for routes like PATCH /stores/:id
// Must run AFTER requireAuth and requireRole
export async function assertStoreOwnerFromParams(req, res, next) {
  try {
    // Id comes from the URL (req.params), never from the request body
    req.store = await assertStoreOwner(req.params.id, req.user.id);
    next();
  } catch (err) {
    sendError(res, err);
  }
}

// Loads the product and makes sure it belongs to the vendor's own store.
// Returns the product so the caller does not need to query again.
export async function assertProductOwner(productId, userId) {
  const store = await Store.findOne({ userId });
  if (!store) throw new HttpError(404, "Store not found");

  const product = await Product.findById(productId);
  if (!product) throw new HttpError(404, "Product not found");

  if (product.storeId.toString() !== store._id.toString()) {
    throw new HttpError(403, "You do not own this product");
  }
  return product;
}
