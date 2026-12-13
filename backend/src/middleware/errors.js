import mongoose from "mongoose";
import multer from "multer";
import { z } from "zod";
import { env } from "../config/env.js";
import { HttpError } from "../lib/http-error.js";

export const notFoundHandler = (req, res) => {
  res.status(404).json({ success: false, message: `No route for ${req.method} ${req.path}` });
};

const toHttpError = (error) => {
  if (error instanceof HttpError) return error;
  if (error instanceof z.ZodError) {
    const fieldErrors = Object.fromEntries(
      error.issues.map((issue) => [issue.path.join("."), issue.message]),
    );
    const first = error.issues[0];
    return new HttpError(400, first?.message ?? "Invalid request", { fieldErrors });
  }
  if (error instanceof mongoose.Error.CastError) return new HttpError(404, "Not found");
  if (error instanceof mongoose.Error.ValidationError) {
    const first = Object.values(error.errors)[0];
    return new HttpError(400, first?.message ?? "Invalid data");
  }
  if (error instanceof multer.MulterError) return new HttpError(400, error.message);
  if (error?.type === "entity.parse.failed") return new HttpError(400, "Malformed JSON body");
  if (error?.type === "entity.too.large") return new HttpError(413, "Request body is too large");
  // Other client errors raised by Express and body-parser (http-errors with expose: true)
  if (error?.expose && error.status >= 400 && error.status < 500) {
    return new HttpError(error.status, error.message);
  }
  if (error?.code === 11000) return new HttpError(409, "That record already exists");
  return null;
};

// Express recognises error handlers by their four-argument signature.
export const errorHandler = (error, req, res, next) => {
  // A response that already started can only be aborted; Express does that.
  if (res.headersSent) return next(error);
  const known = toHttpError(error);
  if (!known) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }
  const status = known?.status ?? 500;
  res.status(status).json({
    success: false,
    message: known?.message ?? "Something went wrong on our side. Please try again",
    ...known?.details,
    ...(env.isProduction || known ? {} : { stack: error?.stack }),
  });
};
