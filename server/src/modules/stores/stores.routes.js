import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import { assertStoreOwnerFromParams } from "../../shared/ownership.js";
import { sendError } from "../../shared/httpError.js";
import {
  createStore,
  getStoreByUserId,
  updateStore,
} from "./stores.service.js";

const router = Router();

// Thin handlers: call the service, send the result, let sendError handle failures
async function createStoreHandler(req, res) {
  try {
    const store = await createStore(req.user.id, req.body);
    res.status(201).json({ store });
  } catch (err) {
    sendError(res, err);
  }
}

async function getMyStoreHandler(req, res) {
  try {
    const store = await getStoreByUserId(req.user.id);
    res.json({ store });
  } catch (err) {
    sendError(res, err);
  }
}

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

// Order matters: "/" and "/me" before "/:id"
router.post("/", requireAuth, requireRole("vendor"), createStoreHandler);
router.get("/me", requireAuth, requireRole("vendor"), getMyStoreHandler);
router.patch(
  "/:id",
  requireAuth,
  requireRole("vendor"),
  assertStoreOwnerFromParams,
  updateStoreHandler,
);

export default router;
