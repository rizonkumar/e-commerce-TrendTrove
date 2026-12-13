import { api } from "@/lib/api";

export interface Review {
  _id: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  size?: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ReviewPage {
  reviews: Review[];
  summary: {
    average: number;
    total: number;
    breakdown: Record<"1" | "2" | "3" | "4" | "5", number>;
  };
  page: number;
  hasMore: boolean;
  myReviewId: string | null;
}

export interface ReviewInput {
  rating: number;
  title: string;
  body: string;
  size?: string;
}

export const fetchReviews = async (productId: string, page: number) =>
  (await api.get<ReviewPage>(`/product/${productId}/reviews`, { params: { page } })).data;

export const saveReview = async (productId: string, input: ReviewInput) =>
  (await api.post<{ review: Review; message: string }>(`/product/${productId}/reviews`, input))
    .data;

export const deleteReview = async (productId: string) =>
  (await api.delete<{ message: string }>(`/product/${productId}/reviews`)).data;
