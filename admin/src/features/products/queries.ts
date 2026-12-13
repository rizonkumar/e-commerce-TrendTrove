import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addProduct, fetchProducts, removeProduct, updateProduct } from "./api";
import { toCatalogue } from "./catalogue";
import type { ApiProduct } from "./types";

export const productKeys = { all: ["products"] as const };

export const useProducts = () =>
  useQuery({ queryKey: productKeys.all, queryFn: fetchProducts, select: toCatalogue });

export const useAddProduct = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: addProduct,
    onSuccess: ({ product }) =>
      client.setQueryData<ApiProduct[]>(productKeys.all, (products) =>
        products ? [product, ...products] : products,
      ),
  });
};

export const useUpdateProduct = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateProduct,
    onSuccess: ({ product }) =>
      client.setQueryData<ApiProduct[]>(productKeys.all, (products) =>
        products?.map((item) => (item._id === product._id ? product : item)),
      ),
  });
};

export const useRemoveProduct = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: removeProduct,
    onSuccess: (_result, id) =>
      client.setQueryData<ApiProduct[]>(productKeys.all, (products) =>
        products?.filter((item) => item._id !== id),
      ),
  });
};
