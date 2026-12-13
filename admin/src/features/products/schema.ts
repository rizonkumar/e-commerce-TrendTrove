import { z } from "zod";
import type { ImageSlots } from "@/components/ui/ImageDrop";
import { CATEGORIES, SIZES, SUB_CATEGORIES, type Product } from "./types";

export const IMAGE_SLOTS = 4;

const fields = {
  name: z.string().trim().min(2, "Give the product a name of at least 2 characters"),
  description: z.string().trim().min(10, "Describe the product in at least 10 characters"),
  price: z
    .number({ error: "Enter a price in rupees" })
    .positive("Price must be more than ₹0")
    .max(10_00_000, "That price looks too high"),
  category: z.enum(CATEGORIES, { error: "Choose a category" }),
  subCategory: z.enum(SUB_CATEGORIES, { error: "Choose a type" }),
  sizes: z.array(z.enum(SIZES)).min(1, "Pick at least one size"),
  bestseller: z.boolean(),
};

const images = z.array(z.instanceof(File).nullable()).length(IMAGE_SLOTS);

/** New products need at least one image; edits keep the current images unless new ones are chosen. */
export const productSchema = (mode: "add" | "edit") =>
  z.object({
    ...fields,
    // Checked on the field, so the message shows alongside the other errors
    images:
      mode === "add"
        ? images.refine(
            (slots) => slots.some(Boolean),
            "Add at least one image. The first one is the cover",
          )
        : images,
  });

export type ProductFormValues = z.infer<ReturnType<typeof productSchema>>;

export const emptySlots = (): ImageSlots => Array.from({ length: IMAGE_SLOTS }, () => null);

export const defaultsFor = (product?: Product): Partial<ProductFormValues> =>
  product
    ? {
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        subCategory: product.subCategory,
        sizes: SIZES.filter((size) => product.sizes.includes(size)),
        bestseller: Boolean(product.bestseller),
        images: emptySlots(),
      }
    : { name: "", description: "", sizes: [], bestseller: false, images: emptySlots() };

/** The multipart body POST /product/add and PUT /product/update expect. */
export const toFormData = (values: ProductFormValues, id?: string) => {
  const body = new FormData();
  if (id) body.append("id", id);
  body.append("name", values.name.trim());
  body.append("description", values.description.trim());
  body.append("price", String(values.price));
  body.append("category", values.category);
  body.append("subCategory", values.subCategory);
  body.append("sizes", JSON.stringify(values.sizes));
  body.append("bestseller", String(values.bestseller));
  // Images are packed into image1..imageN in slot order, skipping empty slots
  values.images
    .filter((file): file is File => file !== null)
    .forEach((file, index) => body.append(`image${index + 1}`, file));
  return body;
};
