import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import { sendError } from "../../shared/httpError.js";
import {
  createProduct,
  listVendorProducts,
  updateProduct,
  deleteProduct,
} from "./products.service.js";
import {
  validateCreateProduct,
  validateUpdateProduct,
} from "./products.schema.js";

const router = Router();

// Every route here is vendor only
router.use(requireAuth, requireRole("vendor"));

// 1. GET /api/vendor/products (registered first, before any /:id route)
router.get("/vendor/products", async (req, res) => {
  try {
    const products = await listVendorProducts(req.user.id);
    res.json({ products });
  } catch (err) {
    sendError(res, err);
  }
});

// 2. POST /api/products
router.post("/products", async (req, res) => {
  try {
    const errors = validateCreateProduct(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }
    const product = await createProduct(req.user.id, req.body);
    res.status(201).json({ product });
  } catch (err) {
    sendError(res, err);
  }
});

// 3. PATCH /api/products/:id
router.patch("/products/:id", async (req, res) => {
  try {
    const errors = validateUpdateProduct(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }
    const product = await updateProduct(req.params.id, req.user.id, req.body);
    res.json({ product });
  } catch (err) {
    sendError(res, err);
  }
});

// 4. DELETE /api/products/:id
router.delete("/products/:id", async (req, res) => {
  try {
    await deleteProduct(req.params.id, req.user.id);
    res.status(204).end();
  } catch (err) {
    sendError(res, err);
  }
});

export default router;
