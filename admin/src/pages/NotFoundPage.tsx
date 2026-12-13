import { ButtonLink } from "@/components/ui/Button";
import { useDocumentTitle } from "@/lib/use-document-title";

const NotFoundPage = () => {
  useDocumentTitle("Not found");
  return (
    <div className="max-w-xl space-y-6 border-t border-ink pt-6">
      <p className="caption text-muted">No. 404 · Missing</p>
      <h1 className="display text-3xl">Nothing filed here</h1>
      <p className="text-muted">That page isn't part of the admin. Head back to the overview.</p>
      <ButtonLink to="/">Back to overview</ButtonLink>
    </div>
  );
};

export default NotFoundPage;
