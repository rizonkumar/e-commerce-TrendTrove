import { Navigate, Outlet, useLocation } from "react-router";
import { useIsSignedIn } from "./store";

/** Route guard: send signed-out visitors to sign in, then bring them back. */
export const RequireAuth = () => {
  const signedIn = useIsSignedIn();
  const location = useLocation();
  if (!signedIn) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/sign-in?next=${next}`} replace />;
  }
  return <Outlet />;
};
