import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useSearchParams } from "react-router";
import { z } from "zod";
import atelier from "@/assets/atelier.jpg";
import { Wordmark } from "@/components/layout/Wordmark";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { useIsSignedIn } from "@/features/auth/store";
import { useSignIn } from "@/features/auth/use-sign-in";
import { ThemeSwitch } from "@/features/theme/ThemeSwitch";
import { getErrorMessage, getStatus } from "@/lib/api";
import { useDocumentTitle } from "@/lib/use-document-title";

const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

type Values = z.infer<typeof schema>;

/** Only follow relative, same-site redirects. */
const safeNext = (next: string | null) =>
  next?.startsWith("/") && !next.startsWith("//") ? next : "/";

/** One message for any credential failure, so the form never says which part was wrong. */
const signInError = (error: unknown) => {
  const status = getStatus(error);
  if (status === 400 || status === 401 || status === 403)
    return "That email and password don't match an admin account";
  return getErrorMessage(error);
};

const SignInForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), mode: "onTouched" });

  const onSubmit = handleSubmit((values) =>
    signIn.mutate({ email: values.email.trim().toLowerCase(), password: values.password }),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-5"
      aria-busy={signIn.isPending || undefined}
    >
      {signIn.isError && (
        <p
          role="alert"
          className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {signInError(signIn.error)}
        </p>
      )}
      <InputField
        label="Email"
        type="email"
        autoComplete="username"
        inputMode="email"
        autoFocus
        error={errors.email?.message}
        {...register("email")}
      />
      <InputField
        label="Password"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        error={errors.password?.message}
        trailing={
          <IconButton
            icon={showPassword ? ViewOffIcon : ViewIcon}
            label={showPassword ? "Hide password" : "Show password"}
            size={18}
            tooltipAlign="end"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((value) => !value)}
          />
        }
        {...register("password")}
      />
      <Button type="submit" size="lg" className="w-full" loading={signIn.isPending}>
        {signIn.isPending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
};

const SignInPage = () => {
  const [params] = useSearchParams();
  const signedIn = useIsSignedIn();
  useDocumentTitle("Sign in");

  if (signedIn) return <Navigate to={safeNext(params.get("next"))} replace />;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <Wordmark linked={false} />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
          <p className="caption mb-4 text-muted">Back office · Staff only</p>
          <h1 className="display mb-3 text-3xl">Sign in</h1>
          <p className="mb-8 text-sm text-muted">
            Manage orders, the catalogue and stock for the TrendTrove store.
          </p>
          <SignInForm />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="caption text-muted">© TrendTrove</p>
          <ThemeSwitch className="w-64" />
        </div>
      </main>
      <figure className="relative hidden border-l border-rule lg:block">
        <img
          src={atelier}
          alt="Folded jeans, a knit cardigan and suede boots laid flat"
          className="absolute inset-0 size-full object-cover dark:brightness-90"
        />
        <figcaption className="caption absolute bottom-6 left-6 bg-paper px-3 py-2 text-ink">
          No. 000 · The stockroom
        </figcaption>
      </figure>
    </div>
  );
};

export default SignInPage;
