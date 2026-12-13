import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

if (env.cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/** Upload local files (multer temp paths) and return their secure URLs. */
export const uploadImages = async (paths, folder = "products") => {
  if (!env.cloudinaryEnabled) {
    throw new Error("Cloudinary is not configured; set the CLOUDINARY_* variables");
  }
  const results = await Promise.all(
    paths.map((path) => cloudinary.uploader.upload(path, { folder, resource_type: "image" })),
  );
  return results.map((result) => result.secure_url);
};
