import { z } from "zod";

// Load .env when present (local dev). On Vercel the variables come from the
// project settings, so a missing file is expected and not an error.
try {
  process.loadEnvFile();
} catch {
  /* no .env file: rely on the process environment */
}

const optional = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .optional();

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8080),
  MONGODB_URL: z.string().min(1, "MONGODB_URL is required"),
  MONGODB_DB: z.string().default("e-commerce"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  ADMIN_EMAIL: optional,
  ADMIN_PASSWORD: optional,
  CORS_ORIGINS: optional,
  // Stripe return URLs are built from this, so drop any trailing slash
  CLIENT_URL: z
    .string()
    .url()
    .default("http://localhost:5173")
    .transform((url) => url.replace(/\/+$/, "")),
  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
  STRIPE_SECRET_KEY: optional,
  RAZORPAY_KEY_ID: optional,
  RAZORPAY_KEY_SECRET: optional,
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

if (parsed.data.JWT_SECRET.length < 32) {
  console.warn("[env] JWT_SECRET is shorter than 32 characters; use a long random value in production");
}

export const env = Object.freeze({
  ...parsed.data,
  corsOrigins:
    parsed.data.CORS_ORIGINS?.split(",")
      .map((origin) => origin.trim().replace(/\/+$/, ""))
      .filter(Boolean) ?? [],
  isProduction: parsed.data.NODE_ENV === "production",
  stripeEnabled: Boolean(parsed.data.STRIPE_SECRET_KEY),
  razorpayEnabled: Boolean(parsed.data.RAZORPAY_KEY_ID && parsed.data.RAZORPAY_KEY_SECRET),
  cloudinaryEnabled: Boolean(
    parsed.data.CLOUDINARY_CLOUD_NAME &&
      parsed.data.CLOUDINARY_API_KEY &&
      parsed.data.CLOUDINARY_API_SECRET,
  ),
});
