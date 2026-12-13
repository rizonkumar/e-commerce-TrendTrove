import { z } from "zod";
import { uploadImages } from "../config/cloudinary.js";
import { badRequest, notFound } from "../lib/http-error.js";
import { isObjectId } from "../lib/ids.js";
import { uploadedImagePaths } from "../middleware/upload.js";
import { CATEGORIES, Product, SIZES, SUB_CATEGORIES } from "../models/product.model.js";
import { Review } from "../models/review.model.js";
import { User } from "../models/user.model.js";

const productId = z.string({ error: "Product not found" }).refine(isObjectId, "Product not found");

const parseList = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return value; // fails the array check below with a 400
  }
};

// The admin form posts multipart data, so every field arrives as a string.
const sizesField = z
  .union([z.array(z.string()), z.string()])
  .transform((value) => {
    if (Array.isArray(value)) return value;
    const trimmed = value.trim();
    return trimmed.startsWith("[") ? parseList(trimmed) : trimmed.split(",");
  })
  .pipe(
    z
      .array(z.string().trim().pipe(z.enum(SIZES)), { error: "Sizes must be a list such as S,M,L" })
      .min(1, "Pick at least one size"),
  );

const productFields = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().min(10),
  price: z.coerce.number().positive(),
  category: z.enum(CATEGORIES),
  subCategory: z.enum(SUB_CATEGORIES),
  sizes: sizesField,
  bestseller: z
    .union([z.boolean(), z.string()])
    .transform((value) => value === true || value === "true")
    .default(false),
});

const MAX_IDS = 100;

export const listProducts = async (req, res) => {
  const { ids: raw } = req.query;
  const ids =
    raw === undefined
      ? null
      : [raw].flat().join(",").split(",").filter(isObjectId).slice(0, MAX_IDS);
  const filter = ids ? { _id: { $in: ids } } : {};
  const products = await Product.find(filter).sort({ date: -1 }).lean();
  res.json({ success: true, products });
};

export const getProduct = async (req, res) => {
  const product = await Product.findById(req.params.productId).lean();
  if (!product) throw notFound("We couldn't find that product");
  res.json({ success: true, product });
};

export const addProduct = async (req, res) => {
  const fields = productFields.parse(req.body);
  const paths = uploadedImagePaths(req);
  if (paths.length === 0) throw badRequest("Upload at least one image");
  const product = await Product.create({ ...fields, image: await uploadImages(paths) });
  res.status(201).json({ success: true, message: "Product added", product });
};

export const updateProduct = async (req, res) => {
  const { id: rawId, ...rest } = req.body;
  const id = productId.parse(rawId);
  const fields = productFields.parse(rest);
  const paths = uploadedImagePaths(req);
  const update = paths.length ? { ...fields, image: await uploadImages(paths) } : fields;
  const product = await Product.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!product) throw notFound("Product not found");
  res.json({ success: true, message: "Product updated", product });
};

export const removeProduct = async (req, res) => {
  const id = productId.parse(req.body?.id);
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw notFound("Product not found");
  // Its reviews go with it, and it leaves every saved bag. Orders keep their snapshots.
  await Promise.all([
    Review.deleteMany({ product: id }),
    User.updateMany(
      { [`cartData.${id}`]: { $exists: true } },
      { $unset: { [`cartData.${id}`]: "" }, $inc: { __v: 1 } },
    ),
  ]);
  res.json({ success: true, message: "Product removed" });
};
