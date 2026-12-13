import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { InputField, TextareaField } from "@/components/ui/Field";
import { ImageDrop } from "@/components/ui/ImageDrop";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { getErrorMessage, getFieldErrors } from "@/lib/api";
import { cn } from "@/lib/cn";
import { resolveImage } from "@/lib/image";
import { defaultsFor, productSchema, type ProductFormValues } from "./schema";
import { CATEGORIES, SIZES, SUB_CATEGORIES, type ApiProduct, type Product } from "./types";

const CATEGORY_OPTIONS = CATEGORIES.map((value) => ({ value, label: value }));
const TYPE_OPTIONS = SUB_CATEGORIES.map((value) => ({ value, label: value }));
const SERVER_FIELDS = ["name", "description", "price", "category", "subCategory", "sizes"] as const;

const Group = ({
  index,
  title,
  children,
  className,
}: {
  index: string;
  title: string;
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={cn(
      "space-y-5 border-t border-rule pt-5 first-of-type:border-t-0 first-of-type:pt-0",
      className,
    )}
  >
    <h2 className="flex items-baseline gap-3">
      <span className="caption text-muted">{index}</span>
      <span className="display text-sm">{title}</span>
    </h2>
    {children}
  </section>
);

interface ProductFormProps {
  /** Lets buttons outside the form (a sheet footer) submit it. */
  id: string;
  mode: "add" | "edit";
  product?: Product;
  onSubmit: (values: ProductFormValues) => Promise<{ product: ApiProduct }>;
  onSuccess: (saved: ApiProduct) => void;
  disabled?: boolean;
}

/** Add and edit share one form. Validation mirrors the API; its messages win when they differ. */
export const ProductForm = ({
  id,
  mode,
  product,
  onSubmit,
  onSuccess,
  disabled,
}: ProductFormProps) => {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema(mode)),
    defaultValues: defaultsFor(product),
    mode: "onTouched",
  });

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const { product: saved } = await onSubmit(values);
      onSuccess(saved);
    } catch (error) {
      setServerError(getErrorMessage(error, "The product couldn't be saved. Please try again"));
      const fieldErrors = getFieldErrors(error);
      for (const field of SERVER_FIELDS) {
        const message = fieldErrors[field];
        if (message) setError(field, { message });
      }
    }
  });

  return (
    <form
      id={id}
      onSubmit={submit}
      noValidate
      className="space-y-8"
      aria-busy={disabled || undefined}
    >
      {serverError && (
        <p
          role="alert"
          className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {serverError}
        </p>
      )}

      <Group index="01" title="Photos">
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageDrop
              legend="Product images"
              value={field.value}
              onChange={field.onChange}
              existing={product?.image.map(resolveImage)}
              error={errors.images?.message}
              disabled={disabled}
              hint={
                mode === "edit"
                  ? "Showing the current images. Adding any new image replaces all of them."
                  : "Up to four images, 5 MB each. The first is the cover; drop several at once."
              }
            />
          )}
        />
      </Group>

      <Group index="02" title="Details">
        <InputField
          label="Name"
          autoComplete="off"
          placeholder="e.g. Men Relaxed Linen Shirt"
          error={errors.name?.message}
          disabled={disabled}
          {...register("name")}
        />
        <TextareaField
          label="Description"
          placeholder="Fabric, fit and how to wear it"
          error={errors.description?.message}
          disabled={disabled}
          {...register("description")}
        />
      </Group>

      <Group index="03" title="Price and placement">
        <div className="grid gap-5 sm:grid-cols-3">
          <InputField
            label="Price"
            type="number"
            inputMode="decimal"
            min={1}
            step="1"
            leading={<span className="font-mono text-sm">₹</span>}
            placeholder="1499"
            error={errors.price?.message}
            disabled={disabled}
            {...register("price", { valueAsNumber: true })}
          />
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select
                label="Category"
                options={CATEGORY_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Choose"
                error={errors.category?.message}
                disabled={disabled}
              />
            )}
          />
          <Controller
            control={control}
            name="subCategory"
            render={({ field }) => (
              <Select
                label="Type"
                options={TYPE_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Choose"
                error={errors.subCategory?.message}
                disabled={disabled}
              />
            )}
          />
        </div>
      </Group>

      <Group index="04" title="Sizes and merchandising">
        <Controller
          control={control}
          name="sizes"
          render={({ field }) => (
            <ChoiceChips
              legend="Sizes in stock"
              options={SIZES}
              value={field.value}
              onChange={field.onChange}
              error={errors.sizes?.message}
            />
          )}
        />
        <Switch
          label="Bestseller"
          description="Feature it in the storefront's bestseller row and give it the bestseller tag."
          disabled={disabled}
          {...register("bestseller")}
        />
      </Group>
    </form>
  );
};
