import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import { assertStoreOwnerFromParams } from "../../shared/ownership.js";
import { sendError } from "../../shared/httpError.js";
import { updateStore } from "./stores.service.js";

const router = Router();

async function updateStoreHandler(req, res) {
  try {
    // req.store was loaded and ownership-checked by assertStoreOwnerFromParams
    const store = await updateStore(req.store, req.body ?? {});

    // Send only safe fields, userId is intentionally not exposed
    res.json({
      store: {
        id: store._id,
        name: store.name,
        slug: store.slug,
        description: store.description,
        address: store.address,
      },
    });
  } catch (err) {
    sendError(res, err);
  }
}

// Order matters: authn -> role -> ownership -> handler
router.patch(
  "/:id",
  requireAuth,
  requireRole("vendor"),
  assertStoreOwnerFromParams,
  updateStoreHandler,
);

export default router;
