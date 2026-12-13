import { env } from "./env";

/** Product images are absolute (Cloudinary) or API-relative (/static/... when seeded locally). */
export const resolveImage = (src: string | undefined) => {
  if (!src) return "";
  return src.startsWith("/") ? `${env.backendUrl}${src}` : src;
};
