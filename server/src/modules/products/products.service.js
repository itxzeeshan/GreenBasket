import { HttpError } from "../../shared/httpError.js";

// Each function is a stub for now. Real logic comes in 11.9 - 11.12.

export async function createProduct(userId, data) {
  throw new HttpError(501, "createProduct not implemented yet"); // 11.9
}

export async function listVendorProducts(userId) {
  throw new HttpError(501, "listVendorProducts not implemented yet"); // 11.10
}

export async function updateProduct(productId, userId, data) {
  throw new HttpError(501, "updateProduct not implemented yet"); // 11.11
}

export async function deleteProduct(productId, userId) {
  throw new HttpError(501, "deleteProduct not implemented yet"); // 11.12
}
