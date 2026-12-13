import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { formatCatalogueNo } from "./catalogue";
import { ProductForm } from "./ProductForm";
import { useUpdateProduct } from "./queries";
import { toFormData } from "./schema";
import type { Product } from "./types";

const FORM_ID = "edit-product-form";

/** Edit in a side sheet with the same form as Add; the list behind keeps its place. */
export const EditProductSheet = ({
  product,
  onClose,
}: {
  product: Product | undefined;
  onClose: () => void;
}) => {
  const update = useUpdateProduct();
  // Keep the heading while the sheet animates closed
  const [shown, setShown] = useState(product);
  if (product && product !== shown) setShown(product);

  const close = () => {
    if (update.isPending) return;
    update.reset();
    onClose();
  };

  return (
    <Dialog
      open={Boolean(product)}
      onClose={close}
      variant="sheet"
      caption={shown ? `Edit · ${formatCatalogueNo(shown.no)}` : undefined}
      title={shown?.name ?? "Edit product"}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={update.isPending}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={update.isPending}>
            {update.isPending ? "Saving" : "Save changes"}
          </Button>
        </>
      }
    >
      {product && (
        <div className="px-5 py-6 sm:px-6">
          <ProductForm
            key={product._id}
            id={FORM_ID}
            mode="edit"
            product={product}
            disabled={update.isPending}
            onSubmit={(values) => update.mutateAsync(toFormData(values, product._id))}
            onSuccess={() => {
              toast.success(`Saved ${product.name}`);
              onClose();
            }}
          />
        </div>
      )}
    </Dialog>
  );
};
