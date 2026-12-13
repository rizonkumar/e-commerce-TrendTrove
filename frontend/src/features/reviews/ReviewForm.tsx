import { StarIcon } from "@hugeicons/core-free-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { InputField, TextareaField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Review } from "./api";
import { useSaveReview } from "./queries";

const schema = z.object({
  rating: z.number().int().min(1, "Pick a rating").max(5),
  title: z.string().trim().min(3, "Give your review a short title").max(80),
  body: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(1000),
  size: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

const StarPicker = ({
  value,
  onChange,
  error,
}: {
  value: number;
  onChange: (v: number) => void;
  error?: string;
}) => (
  <fieldset className="space-y-2">
    <legend className="text-sm font-medium">Your rating</legend>
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? "s" : ""}, ${LABELS[star - 1]}`}
          onClick={() => onChange(star)}
          className="inline-flex size-10 items-center justify-center rounded-xs hover:bg-surface-2"
        >
          <Icon
            icon={StarIcon}
            size={22}
            className={cn(star <= value ? "fill-current text-ink" : "text-ink/30")}
          />
        </button>
      ))}
      <span className="caption ml-2 text-muted">{value ? LABELS[value - 1] : "Not rated"}</span>
    </div>
    {error && (
      <p className="text-xs text-danger" role="alert">
        {error}
      </p>
    )}
  </fieldset>
);

interface ReviewFormProps {
  productId: string;
  sizes: string[];
  existing?: Review;
  onDone: () => void;
}

export const ReviewForm = ({ productId, sizes, existing, onDone }: ReviewFormProps) => {
  const save = useSaveReview(productId);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rating: existing?.rating ?? 0,
      title: existing?.title ?? "",
      body: existing?.body ?? "",
      size: existing?.size ?? "",
    },
  });

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { ...values, size: values.size || undefined },
      {
        onSuccess: (data) => {
          toast.success(data.message);
          onDone();
        },
        onError: (error) => toast.error(getErrorMessage(error, "We couldn't save your review")),
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 border border-rule p-5 sm:p-6">
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <StarPicker
            value={field.value}
            onChange={field.onChange}
            error={errors.rating?.message}
          />
        )}
      />
      <InputField
        label="Title"
        maxLength={80}
        error={errors.title?.message}
        {...register("title")}
      />
      <TextareaField
        label="Review"
        maxLength={1000}
        hint="How did it fit, feel and wash?"
        error={errors.body?.message}
        {...register("body")}
      />
      <Controller
        control={control}
        name="size"
        render={({ field }) => (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Size you bought (optional)</legend>
            <div role="radiogroup" aria-label="Size you bought" className="flex flex-wrap gap-2">
              {["", ...sizes].map((size) => (
                <Chip
                  key={size || "unsure"}
                  kind="radio"
                  selected={(field.value ?? "") === size}
                  onClick={() => field.onChange(size)}
                >
                  {size || "Not sure"}
                </Chip>
              ))}
            </div>
          </fieldset>
        )}
      />
      <div className="flex gap-3">
        <Button type="submit" loading={save.isPending}>
          {existing ? "Update review" : "Post review"}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
};
