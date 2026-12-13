import mongoose from "mongoose";

export const CATEGORIES = ["Men", "Women", "Kids"];
export const SUB_CATEGORIES = ["Topwear", "Bottomwear", "Winterwear"];
export const SIZES = ["S", "M", "L", "XL", "XXL"];

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  // Cloudinary URLs, or /static/products/* paths when seeded locally
  image: { type: [String], required: true },
  category: { type: String, required: true, enum: CATEGORIES },
  subCategory: { type: String, required: true, enum: SUB_CATEGORIES },
  sizes: { type: [String], required: true },
  bestseller: { type: Boolean, default: false },
  date: { type: Number, required: true, default: Date.now },
  // Denormalised from reviews so listings can show ratings without a join
  ratingAverage: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
});

productSchema.index({ date: -1 });
productSchema.index({ category: 1, subCategory: 1 });

export const Product = mongoose.models.product || mongoose.model("product", productSchema);
