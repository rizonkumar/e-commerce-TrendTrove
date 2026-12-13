import { api } from "@/lib/api";
import type { SessionResponse, User } from "./types";

export interface Credentials {
  email: string;
  password: string;
}

export const signIn = async (credentials: Credentials) =>
  (await api.post<SessionResponse>("/user/login", credentials)).data;

export const register = async (input: Credentials & { name: string }) =>
  (await api.post<SessionResponse>("/user/register", input)).data;

export const fetchMe = async () => (await api.get<{ user: User }>("/user/me")).data.user;
