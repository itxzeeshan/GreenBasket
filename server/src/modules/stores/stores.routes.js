import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import { assertStoreOwnerFromParams } from "../../shared/ownership.js";
import { sendError } from "../../shared/httpError.js";
import {
  createStore,
  getStoreByUserId,
  updateStore,
} from "./stores.service.js";
import { validateCreateStore, validateUpdateStore } from "./stores.schema.js";

const router = Router();

async function createStoreHandler(req, res) {
  try {
    // Validate and clean the body first; invalid input stops here with 400
    const { errors, data } = validateCreateStore(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    // userId comes from the verified JWT, never from the body
    const store = await createStore(req.user.id, data);
    res.status(201).json({ store });
  } catch (err) {
    sendError(res, err);
  }
}

async function getMyStoreHandler(req, res) {
  try {
    // userId comes from the JWT only; there is no :id in this URL
    const store = await getStoreByUserId(req.user.id);

    // No store yet: 404 is the signal Chapter 10 uses to start onboarding
    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

    res.json({ store });
  } catch (err) {
    sendError(res, err);
  }
}

async function updateStoreHandler(req, res) {
  try {
    // Ownership was already checked by middleware; req.store is the owner's store
    const { errors, data } = validateUpdateStore(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    // An empty or all-unknown body would change nothing, so say so clearly
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    const store = await updateStore(req.store, data);

    // userId is intentionally not exposed in the response
    res.json({
      store: {
        id: store._id,
        name: store.name,
        slug: store.slug,
        description: store.description,
        address: store.address,
        logoUrl: store.logoUrl,
        updatedAt: store.updatedAt,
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
