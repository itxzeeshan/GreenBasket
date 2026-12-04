import express from "express";
import cors from "cors";
import { config } from "./shared/config.js";
import { isDbConnected } from "./shared/db.js";
import authRoutes from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";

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

app.use("/api/auth", authRoutes);

// Optional: JSON 404 for any unknown path
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

export default app;
