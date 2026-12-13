import { Router } from "express";
import {
  addProduct,
  getProduct,
  listProducts,
  removeProduct,
  updateProduct,
} from "../controllers/product.controller.js";
import {
  deleteReview,
  listReviews,
  reviewSchema,
  upsertReview,
} from "../controllers/review.controller.js";
import { optionalUser, requireAdmin, requireUser } from "../middleware/auth.js";
import { productImages } from "../middleware/upload.js";
import { validateBody } from "../middleware/validate.js";

export const productRouter = Router()
  // Catalogue (public)
  .get("/all", listProducts)
  .get("/:productId", getProduct)
  // Reviews
  .get("/:productId/reviews", optionalUser, listReviews)
  .post("/:productId/reviews", requireUser, validateBody(reviewSchema), upsertReview)
  .delete("/:productId/reviews", requireUser, deleteReview)
  // Admin panel (paths kept for the existing admin app)
  .post("/add", requireAdmin, productImages, addProduct)
  .put("/update", requireAdmin, productImages, updateProduct)
  .delete("/remove", requireAdmin, removeProduct);
