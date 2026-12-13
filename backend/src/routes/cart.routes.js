import { Router } from "express";
import {
  addItem,
  clearCart,
  getCart,
  lineSchema,
  merge,
  mergeSchema,
  setItem,
} from "../controllers/cart.controller.js";
import { requireUser } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

export const cartRouter = Router()
  .use(requireUser)
  .get("/", getCart)
  .delete("/", clearCart)
  .post("/items", validateBody(lineSchema), addItem)
  .put("/items", validateBody(lineSchema), setItem)
  .post("/merge", validateBody(mergeSchema), merge);
