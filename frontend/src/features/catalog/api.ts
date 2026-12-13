import { api } from "@/lib/api";
import type { ApiProduct } from "./types";

export const fetchProducts = async () => {
  const { data } = await api.get<{ products: ApiProduct[] }>("/product/all");
  return data.products;
};
