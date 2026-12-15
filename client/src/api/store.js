import { apiRequest } from "./client.js";

// GET /stores/me - returns the vendor's own store (404 if none yet)
export function getMyStore() {
  return apiRequest("/api/stores/me");
}

// POST /stores - create a new store
export function createStore(data) {
  return apiRequest("/api/stores", { method: "POST", body: data });
}

// PATCH /stores/:id - update an existing store
export function updateStore(id, data) {
  return apiRequest(`/api/stores/${id}`, { method: "PATCH", body: data });
}
