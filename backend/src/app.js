import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env.js";
import { paymentOptions } from "./lib/payments.js";
import { COUPONS, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "./lib/pricing.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { cartRouter } from "./routes/cart.routes.js";
import { orderRouter } from "./routes/order.routes.js";
import { productRouter } from "./routes/product.routes.js";
import { userRouter } from "./routes/user.routes.js";

const assetsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Try again in a few minutes" },
});

export const createApp = () => {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: env.corsOrigins.length ? env.corsOrigins : true }));
  app.use(express.json({ limit: "100kb" }));

  // Product photos for locally seeded catalogues (see scripts/seed.js)
  app.use(
    "/static/products",
    (req, res, next) => (req.path.endsWith(".png") ? next() : res.sendStatus(404)),
    express.static(assetsDir, { maxAge: "7d", immutable: true }),
  );

  app.get("/", (_req, res) => res.json({ success: true, name: "TrendTrove API", version: "2" }));
  app.get("/api/health", (_req, res) => res.json({ success: true, status: "ok" }));
  app.get("/api/config", (_req, res) =>
    res.json({
      success: true,
      payments: paymentOptions(),
      shipping: { fee: SHIPPING_FEE, freeAbove: FREE_SHIPPING_THRESHOLD },
      coupons: Object.values(COUPONS).map(({ code, label }) => ({ code, label })),
    }),
  );

  app.use("/api/user/login", authLimiter);
  app.use("/api/user/register", authLimiter);
  app.use("/api/user/admin", authLimiter);

  app.use("/api/user", userRouter);
  app.use("/api/product", productRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/order", orderRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};
