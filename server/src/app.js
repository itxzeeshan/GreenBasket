import express from "express";
import cors from "cors";
import { config } from "./shared/config.js";
import { isDbConnected } from "./shared/db.js";
import authRoutes from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { requireAuth, requireRole } from "./modules/auth/auth.middleware.js";
import storesRoutes from "./modules/stores/stores.routes.js";
import productsRouter from "./modules/products/products.routes.js";

const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser()); // fills req.cookies so we can read the refresh cookie

app.get("/health", (req, res) => {
  if (isDbConnected()) {
    return res.status(200).json({ status: "ok", db: "connected" });
  }
  return res.status(503).json({ status: "degraded", db: "disconnected" });
});
app.get(
  "/api/_test/vendor-only",
  requireAuth,
  requireRole("vendor"),
  (req, res) => {
    res.json({ ok: true, role: req.user.role });
  },
);

app.use("/api/auth", authRoutes);

app.use("/api/stores", storesRoutes);
app.use("/api", productsRouter);

// Optional: JSON 404 for any unknown path
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

export default app;
