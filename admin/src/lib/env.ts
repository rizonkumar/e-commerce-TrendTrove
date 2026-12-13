const backendUrl = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.replace(/\/$/, "");

if (!backendUrl) {
  console.error("VITE_BACKEND_URL is not set; API requests will fail. See .env.example.");
}

export const env = {
  backendUrl: backendUrl ?? "",
} as const;
