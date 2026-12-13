/**
 * Seed the catalogue from assets/assets.js.
 *
 *   npm run seed                 # images served by this API from /static/products
 *   npm run seed -- --cloudinary # upload images to Cloudinary first (needs CLOUDINARY_*)
 *   npm run seed -- --demo       # also add sample shoppers and reviews for a demo store
 *
 * Product ids are derived from the catalogue keys, so re-seeding keeps carts,
 * orders and reviews pointing at the same products.
 */
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { products } from "../assets/assets.js";
import { uploadImages } from "../src/config/cloudinary.js";
import { connectDB } from "../src/config/db.js";
import { Product } from "../src/models/product.model.js";
import { Review } from "../src/models/review.model.js";
import { User } from "../src/models/user.model.js";

const args = new Set(process.argv.slice(2));
const assetsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");

const stableId = (key) =>
  new mongoose.Types.ObjectId(createHash("sha1").update(`trendtrove:${key}`).digest("hex").slice(0, 24));

const resolveImages = async (files) =>
  args.has("--cloudinary")
    ? uploadImages(files.map((file) => path.join(assetsDir, file)))
    : files.map((file) => `/static/products/${file}`);

const seedProducts = async () => {
  for (const { _id, image, ...product } of products) {
    const id = stableId(_id);
    await Product.updateOne(
      { _id: id },
      { $set: { ...product, image: await resolveImages(image) } },
      { upsert: true },
    );
  }
  console.log(`Seeded ${products.length} products`);
};

// Sample data for a demo store, clearly fake and opt-in.
const DEMO_SHOPPERS = ["Aditi Rao", "Kabir Mehta", "Sana Iqbal", "Rohan Das", "Meera Pillai"];
const DEMO_REVIEWS = [
  [5, "Fits exactly as described", "True to size and the fabric feels heavier than the price suggests. Washed twice, no shrinking."],
  [4, "Good everyday piece", "Comfortable and the colour is accurate to the photos. Sleeves run slightly long for me."],
  [5, "Bought a second one", "Wore it all week. Picked up another colour because it layers well under a jacket."],
  [3, "Nice, but size up", "Quality is fine, but it's a snug fit. I'd go one size up next time."],
  [4, "Soft and well stitched", "Seams are neat and it kept its shape after a few washes. Delivery was quick too."],
];

const seedDemo = async () => {
  const password = await bcrypt.hash("Demo@12345", 12);
  const shoppers = [];
  for (const [index, name] of DEMO_SHOPPERS.entries()) {
    const email = `shopper${index + 1}@demo.trendtrove.dev`;
    shoppers.push(
      await User.findOneAndUpdate(
        { email },
        { $setOnInsert: { name, email, password, cartData: {} } },
        { upsert: true, returnDocument: "after" },
      ),
    );
  }

  const reviewed = products.filter((_, index) => index % 3 === 0);
  for (const [productIndex, product] of reviewed.entries()) {
    const productId = stableId(product._id);
    const count = 2 + (productIndex % 4);
    for (let i = 0; i < count; i++) {
      const shopper = shoppers[(productIndex + i) % shoppers.length];
      const [rating, title, body] = DEMO_REVIEWS[(productIndex + i) % DEMO_REVIEWS.length];
      await Review.updateOne(
        { product: productId, user: shopper._id },
        {
          $set: {
            authorName: shopper.name,
            rating,
            title,
            body,
            size: product.sizes[i % product.sizes.length],
            verifiedPurchase: i % 2 === 0,
          },
        },
        { upsert: true },
      );
    }
    await Review.syncProductRating(productId);
  }
  console.log(`Seeded ${shoppers.length} demo shoppers and reviews on ${reviewed.length} products`);
};

try {
  await connectDB();
  await seedProducts();
  if (args.has("--demo")) await seedDemo();
} finally {
  await mongoose.disconnect();
}
