import { env } from "../config/env.js";
import { forbidden, unauthorized } from "../lib/http-error.js";
import { verifyToken } from "../lib/token.js";

const readBearer = (req) => {
  const header = req.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  return scheme === "Bearer" && token ? token : null;
};

const decode = (req) => {
  const token = readBearer(req);
  if (!token) throw unauthorized();
  try {
    return verifyToken(token);
  } catch {
    throw unauthorized("Your session has expired. Please sign in again");
  }
};

/** Requires a signed-in shopper. Sets `req.userId`. */
export const requireUser = (req, _res, next) => {
  const claims = decode(req);
  if (!claims.id) throw unauthorized();
  req.userId = String(claims.id);
  next();
};

/** Attaches `req.userId` when a valid token is present, otherwise continues anonymously. */
export const optionalUser = (req, _res, next) => {
  const token = readBearer(req);
  if (token) {
    try {
      const claims = verifyToken(token);
      if (claims.id) req.userId = String(claims.id);
    } catch {
      /* treat an invalid token as anonymous on public routes */
    }
  }
  next();
};

/** Requires the admin token issued by POST /api/user/admin. */
export const requireAdmin = (req, _res, next) => {
  const claims = decode(req);
  if (claims.role !== "admin" || !env.ADMIN_EMAIL || claims.email !== env.ADMIN_EMAIL) {
    throw forbidden();
  }
  next();
};
