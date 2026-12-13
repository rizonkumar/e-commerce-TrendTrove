import axios, { type AxiosError } from "axios";
import { env } from "./env";

interface ApiErrorBody {
  message?: string;
  fieldErrors?: Record<string, string>;
}

/** Single HTTP client. The bearer token and sign-out on 401/403 live in features/auth/session.ts. */
export const api = axios.create({
  baseURL: `${env.backendUrl}/api`,
  timeout: 20_000,
});

export const isApiError = (error: unknown): error is AxiosError<ApiErrorBody> =>
  axios.isAxiosError(error);

/** The server's message when it sent one, otherwise a plain explanation. */
export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again",
) => {
  if (isApiError(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    if (error.code === "ECONNABORTED") return "The request timed out. Check the API and retry";
    if (!error.response) return "Can't reach the API. Check that it's running and retry";
  }
  return fallback;
};

export const getFieldErrors = (error: unknown) =>
  isApiError(error) ? (error.response?.data?.fieldErrors ?? {}) : {};

export const getStatus = (error: unknown) =>
  isApiError(error) ? error.response?.status : undefined;
