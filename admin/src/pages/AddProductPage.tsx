import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ProductForm } from "@/features/products/ProductForm";
import { useAddProduct } from "@/features/products/queries";
import { toFormData } from "@/features/products/schema";
import { useDocumentTitle } from "@/lib/use-document-title";

const FORM_ID = "add-product-form";

const AddProductPage = () => {
  useDocumentTitle("Add product");
  const add = useAddProduct();
  const navigate = useNavigate();
  // A new key remounts the form, which resets every field and image
  const [formKey, setFormKey] = useState(0);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        caption="Catalogue · New entry"
        title="Add product"
        description="It goes live on the storefront as soon as it's saved."
      />
      <ProductForm
        key={formKey}
        id={FORM_ID}
        mode="add"
        disabled={add.isPending}
        onSubmit={(values) => add.mutateAsync(toFormData(values))}
        onSuccess={(saved) => {
          toast.success(`Added ${saved.name}`, {
            action: { label: "View products", onClick: () => void navigate("/products") },
          });
          setFormKey((key) => key + 1);
        }}
      />
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-rule bg-paper/95 px-4 py-4 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        <ButtonLink to="/products" variant="ghost">
          Cancel
        </ButtonLink>
        <Button type="submit" form={FORM_ID} loading={add.isPending} className="min-w-36">
          {add.isPending ? "Adding" : "Add product"}
        </Button>
      </div>
    </div>
  );
};

export default AddProductPage;
