import { apiJson } from "./client.js";

// GET /stores/me - returns the vendor's own store (404 if none yet)
export function getMyStore() {
  return apiJson("/stores/me");
}

// POST /stores - create a new store
export function createStore(data) {
  return apiJson("/stores", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// PATCH /stores/:id - update an existing store
export function updateStore(id, data) {
  return apiJson(`/stores/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}
