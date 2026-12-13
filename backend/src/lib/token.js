import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/** @param {{ id?: string, role: "user" | "admin", email?: string }} claims */
export const signToken = (claims) =>
  jwt.sign(claims, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET);
