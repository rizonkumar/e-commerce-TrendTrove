import { Router } from "express";
import {
  cancelMyOrder,
  getMyOrder,
  listAllOrders,
  listMyOrders,
  placeOrder,
  placeOrderSchema,
  quote,
  quoteSchema,
  statusSchema,
  updateStatus,
  verifyRazorpay,
  verifyRazorpaySchema,
  verifyStripe,
  verifyStripeSchema,
} from "../controllers/order.controller.js";
import { optionalUser, requireAdmin, requireUser } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

export const orderRouter = Router()
  .post("/quote", optionalUser, validateBody(quoteSchema), quote)
  .post("/", requireUser, validateBody(placeOrderSchema), placeOrder)
  .get("/mine", requireUser, listMyOrders)
  // Admin panel (paths kept for the existing admin app)
  .get("/allOrders", requireAdmin, listAllOrders)
  .put("/updateStatus", requireAdmin, validateBody(statusSchema), updateStatus)
  // Single order, owned by the signed-in shopper
  .get("/:orderId", requireUser, getMyOrder)
  .post("/:orderId/cancel", requireUser, cancelMyOrder)
  .post("/:orderId/verify/stripe", requireUser, validateBody(verifyStripeSchema), verifyStripe)
  .post("/:orderId/verify/razorpay", requireUser, validateBody(verifyRazorpaySchema), verifyRazorpay);
