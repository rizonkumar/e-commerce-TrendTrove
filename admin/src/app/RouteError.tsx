import { Alert02Icon } from "@hugeicons/core-free-icons";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { buttonClass } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/Icon";

/** Last-resort boundary: a render error or a failed route chunk. */
export const RouteError = () => {
  const error = useRouteError();
  const chunkFailed =
    error instanceof TypeError &&
    /dynamically imported module|Importing a module/i.test(error.message);
  console.error(error);

  const title =
    isRouteErrorResponse(error) && error.status === 404 ? "Page not found" : "Something broke";
  const message = chunkFailed
    ? "A new version of the admin was released while you had it open. Reload to get it."
    : "An unexpected error stopped this page from loading. Reloading usually fixes it.";

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-6">
      <Icon icon={Alert02Icon} size={28} className="text-danger" />
      <h1 className="display text-3xl">{title}</h1>
      <p className="text-muted">{message}</p>
      <div className="flex gap-3">
        <button
          type="button"
          className={buttonClass("primary")}
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
        <Link to="/" reloadDocument className={buttonClass("secondary")}>
          Back to overview
        </Link>
      </div>
    </div>
  );
};
