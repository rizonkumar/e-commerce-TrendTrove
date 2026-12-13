import mongoose from "mongoose";
import { z } from "zod";
import { notFound } from "../lib/http-error.js";
import { liveOrdersOf, Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { Review } from "../models/review.model.js";
import { User } from "../models/user.model.js";

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Pick a rating").max(5),
  title: z.string().trim().min(3, "Give your review a short title").max(80),
  body: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(1000),
  size: z.string().trim().max(5).optional(),
});

const PAGE_SIZE = 10;

const ensureProduct = async (productId) => {
  if (!(await Product.exists({ _id: productId }))) throw notFound("Product not found");
};

const ratingBreakdown = async (productId) => {
  const rows = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(productId)) } },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
  ]);
  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const row of rows) breakdown[row._id] = row.count;
  return breakdown;
};

export const listReviews = async (req, res) => {
  const { productId } = req.params;
  await ensureProduct(productId);
  const page = Math.max(1, Number(req.query.page) || 1);

  const [reviews, total, breakdown, mine] = await Promise.all([
    Review.find({ product: productId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select("-user")
      .lean(),
    Review.countDocuments({ product: productId }),
    ratingBreakdown(productId),
    req.userId ? Review.findOne({ product: productId, user: req.userId }).lean() : null,
  ]);

  const average = total
    ? Math.round((Object.entries(breakdown).reduce((sum, [stars, n]) => sum + stars * n, 0) / total) * 10) /
      10
    : 0;

  res.json({
    success: true,
    reviews,
    summary: { average, total, breakdown },
    page,
    hasMore: page * PAGE_SIZE < total,
    myReviewId: mine?._id ?? null,
  });
};

const hasBoughtProduct = (userId, productId) =>
  Order.exists({ ...liveOrdersOf(userId), "items.productId": String(productId) });

export const upsertReview = async (req, res) => {
  const { productId } = req.params;
  await ensureProduct(productId);
  const user = await User.findById(req.userId).select("name");
  if (!user) throw notFound("Account not found");

  const review = await Review.findOneAndUpdate(
    { product: productId, user: req.userId },
    {
      ...req.body,
      authorName: user.name,
      verifiedPurchase: Boolean(await hasBoughtProduct(req.userId, productId)),
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
  await Review.syncProductRating(productId);

  res.status(201).json({ success: true, message: "Thanks for your review", review });
};

export const deleteReview = async (req, res) => {
  const { productId } = req.params;
  const deleted = await Review.findOneAndDelete({ product: productId, user: req.userId });
  if (!deleted) throw notFound("You haven't reviewed this product");
  await Review.syncProductRating(productId);
  res.json({ success: true, message: "Review deleted" });
};
