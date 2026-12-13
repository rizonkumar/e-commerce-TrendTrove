import mongoose from "mongoose";
import { env } from "./env.js";

let connection;

/**
 * Connect once and reuse the promise. Serverless invocations share the module
 * scope while warm, so this avoids opening a new pool per request.
 */
export const connectDB = () => {
  connection ??= mongoose
    .connect(env.MONGODB_URL, { dbName: env.MONGODB_DB, serverSelectionTimeoutMS: 8000 })
    .catch((error) => {
      connection = undefined;
      throw error;
    });
  return connection;
};
