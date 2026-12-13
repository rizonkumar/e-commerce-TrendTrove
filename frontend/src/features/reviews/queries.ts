import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "../catalog/queries";
import { deleteReview, fetchReviews, saveReview, type ReviewInput } from "./api";

export const reviewKeys = {
  product: (productId: string) => ["reviews", productId] as const,
};

export const useReviews = (productId: string, signedIn: boolean) =>
  useInfiniteQuery({
    // Signed-in shoppers also get "my review", so cache them separately
    queryKey: [...reviewKeys.product(productId), signedIn],
    queryFn: ({ pageParam }) => fetchReviews(productId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });

const useInvalidateReviews = (productId: string) => {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: reviewKeys.product(productId) }),
      // Ratings are denormalised onto products
      client.invalidateQueries({ queryKey: productKeys.all }),
    ]);
};

export const useSaveReview = (productId: string) => {
  const invalidate = useInvalidateReviews(productId);
  return useMutation({
    mutationFn: (input: ReviewInput) => saveReview(productId, input),
    onSuccess: invalidate,
  });
};

export const useDeleteReview = (productId: string) => {
  const invalidate = useInvalidateReviews(productId);
  return useMutation({ mutationFn: () => deleteReview(productId), onSuccess: invalidate });
};
