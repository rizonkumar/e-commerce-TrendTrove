import axios, { type AxiosError } from "axios";
import { env } from "./env";

interface ApiErrorBody {
  message?: string;
  fieldErrors?: Record<string, string>;
}

/** Single HTTP client. Auth and session-expiry handling live in features/auth/session.ts. */
export const api = axios.create({
  baseURL: `${env.backendUrl}/api`,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

export const isApiError = (error: unknown): error is AxiosError<ApiErrorBody> =>
  axios.isAxiosError(error);

/** A message that is safe to show a shopper. */
export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again",
) => {
  if (isApiError(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    if (error.code === "ECONNABORTED")
      return "The request timed out. Check your connection and retry";
    if (!error.response)
      return "We can't reach the store right now. Check your connection and retry";
  }
  return fallback;
};

export const getFieldErrors = (error: unknown) =>
  isApiError(error) ? (error.response?.data?.fieldErrors ?? {}) : {};

export const getStatus = (error: unknown) =>
  isApiError(error) ? error.response?.status : undefined;
