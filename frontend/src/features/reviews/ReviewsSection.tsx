import { CheckmarkCircle02Icon, StarIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Rating } from "@/components/ui/Rating";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { getErrorMessage } from "@/lib/api";
import { formatDate, plural } from "@/lib/format";
import { useIsSignedIn } from "../auth/store";
import type { ReviewPage } from "./api";
import { useDeleteReview, useReviews } from "./queries";
import { ReviewForm } from "./ReviewForm";

const Breakdown = ({ summary }: { summary: ReviewPage["summary"] }) => (
  <div className="space-y-5">
    <div className="flex items-end gap-4">
      <span className="display tabular text-4xl">{summary.average.toFixed(1)}</span>
      <div className="pb-1">
        <Rating value={summary.average} size={16} />
        <p className="caption mt-1 text-muted">{plural(summary.total, "review")}</p>
      </div>
    </div>
    <dl className="space-y-1.5">
      {([5, 4, 3, 2, 1] as const).map((stars) => {
        const count = summary.breakdown[stars];
        const share = summary.total ? count / summary.total : 0;
        return (
          <div key={stars} className="grid grid-cols-[2.5rem_1fr_2rem] items-center gap-3">
            <dt className="caption text-muted">{stars} ★</dt>
            <dd className="h-1 bg-rule" aria-hidden>
              <div
                className="h-full origin-left bg-ink"
                style={{ transform: `scaleX(${share})` }}
              />
            </dd>
            <dd className="caption tabular text-right text-muted">
              <span className="sr-only">{`${stars} stars: `}</span>
              {count}
            </dd>
          </div>
        );
      })}
    </dl>
  </div>
);

const ListSkeleton = () => (
  <div className="space-y-8" role="status" aria-label="Loading reviews">
    {[0, 1, 2].map((key) => (
      <div key={key} className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
      </div>
    ))}
  </div>
);

interface ReviewsSectionProps {
  productId: string;
  sizes: string[];
}

export const ReviewsSection = ({ productId, sizes }: ReviewsSectionProps) => {
  const signedIn = useIsSignedIn();
  const location = useLocation();
  const [writing, setWriting] = useState(false);
  const query = useReviews(productId, signedIn);
  const remove = useDeleteReview(productId);

  const first = query.data?.pages[0];
  const reviews = query.data?.pages.flatMap((page) => page.reviews) ?? [];
  const myReviewId = first?.myReviewId;
  const myReview = reviews.find((review) => review._id === myReviewId);

  const writeAction = signedIn ? (
    !writing && (
      <Button variant="secondary" size="sm" onClick={() => setWriting(true)}>
        {myReviewId ? "Edit your review" : "Write a review"}
      </Button>
    )
  ) : (
    <Link
      to={`/login?next=${encodeURIComponent(location.pathname)}`}
      className="link-underline text-sm"
    >
      Sign in to review
    </Link>
  );

  return (
    <section id="reviews" className="scroll-mt-32">
      <SectionHeading
        title="Reviews"
        caption={first ? plural(first.summary.total, "review") : "Reviews"}
        action={writeAction}
        className="mb-10"
      />

      {query.isError && (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          retrying={query.isRefetching}
        />
      )}

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          {first ? (
            <Breakdown summary={first.summary} />
          ) : (
            query.isPending && <Skeleton className="h-40 w-full" />
          )}
        </div>

        <div className="space-y-8 lg:col-span-8">
          {writing && (
            <ReviewForm
              productId={productId}
              sizes={sizes}
              existing={myReview}
              onDone={() => setWriting(false)}
            />
          )}

          {query.isPending && <ListSkeleton />}

          {first && reviews.length === 0 && !writing && (
            <StatePanel icon={StarIcon} title="No reviews yet" className="border-t-0 pt-0">
              Bought this? Tell other shoppers how it fits.
            </StatePanel>
          )}

          <ul className="divide-y divide-rule">
            {reviews.map((review) => (
              <li key={review._id} className="space-y-2 py-6 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Rating value={review.rating} size={13} />
                  <span className="caption text-muted">{formatDate(review.createdAt)}</span>
                  {review.verifiedPurchase && (
                    <span className="caption inline-flex items-center gap-1 text-success">
                      <Icon icon={CheckmarkCircle02Icon} size={13} /> Verified buyer
                    </span>
                  )}
                </div>
                <h3 className="font-medium">{review.title}</h3>
                <p className="max-w-prose text-sm leading-relaxed text-muted">{review.body}</p>
                <p className="caption text-muted">
                  {review.authorName}
                  {review.size && ` · Bought size ${review.size}`}
                </p>
                {review._id === myReviewId && (
                  <button
                    type="button"
                    className="link-underline text-xs text-muted hover:text-ink"
                    disabled={remove.isPending}
                    onClick={() =>
                      remove.mutate(undefined, {
                        onSuccess: () => toast("Your review was deleted"),
                        onError: (error) => toast.error(getErrorMessage(error)),
                      })
                    }
                  >
                    Delete my review
                  </button>
                )}
              </li>
            ))}
          </ul>

          {query.hasNextPage && (
            <Button
              variant="secondary"
              onClick={() => void query.fetchNextPage()}
              loading={query.isFetchingNextPage}
            >
              More reviews
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};
