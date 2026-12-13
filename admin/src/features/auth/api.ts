import { api } from "@/lib/api";

export interface Credentials {
  email: string;
  password: string;
}

export const signIn = async (credentials: Credentials) =>
  (await api.post<{ token: string; message: string }>("/user/admin", credentials)).data;
