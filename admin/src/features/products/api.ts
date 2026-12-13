import { api } from "@/lib/api";
import type { ApiProduct } from "./types";

interface ProductResponse {
  product: ApiProduct;
  message: string;
}

export const fetchProducts = async () =>
  (await api.get<{ products: ApiProduct[] }>("/product/all")).data.products;

// Uploads go to Cloudinary on the server, which can take a while
const UPLOAD_TIMEOUT = 120_000;

export const addProduct = async (body: FormData) =>
  (await api.post<ProductResponse>("/product/add", body, { timeout: UPLOAD_TIMEOUT })).data;

export const updateProduct = async (body: FormData) =>
  (await api.put<ProductResponse>("/product/update", body, { timeout: UPLOAD_TIMEOUT })).data;

export const removeProduct = async (id: string) =>
  (await api.delete<{ message: string }>("/product/remove", { data: { id } })).data;
