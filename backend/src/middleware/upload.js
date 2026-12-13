import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import multer from "multer";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_FIELDS = ["image1", "image2", "image3", "image4"];

const parseImages = multer({
  dest: tmpdir(),
  limits: { fileSize: MAX_IMAGE_BYTES },
  fileFilter: (_req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
}).fields(IMAGE_FIELDS.map((name) => ({ name, maxCount: 1 })));

/** Temp paths of the uploaded images in field order. */
export const uploadedImagePaths = (req) =>
  IMAGE_FIELDS.map((name) => req.files?.[name]?.[0]?.path).filter(Boolean);

/**
 * Multipart parser for the admin product form: up to four images, 5 MB each.
 * The temp files are deleted once the response ends, whether the request
 * succeeded, failed validation or errored. (Multer removes partial files itself
 * when parsing fails.)
 */
export const productImages = (req, res, next) => {
  res.once("close", () => {
    for (const path of uploadedImagePaths(req)) rm(path, { force: true }).catch(() => {});
  });
  parseImages(req, res, next);
};
