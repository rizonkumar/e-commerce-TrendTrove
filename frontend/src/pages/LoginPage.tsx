import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useSearchParams } from "react-router";
import { z } from "zod";
import atelier from "@/assets/atelier.jpg";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { useIsSignedIn } from "@/features/auth/store";
import { useSignIn } from "@/features/auth/use-sign-in";
import { getErrorMessage, getFieldErrors } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useDocumentTitle } from "@/lib/use-document-title";

const email = z.email("Enter a valid email address");

const signInSchema = z.object({
  name: z.string().optional(),
  email,
  password: z.string().min(1, "Enter your password"),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email,
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/\d/, "Add a number"),
});

type Mode = "signin" | "register";
type FormValues = z.infer<typeof signInSchema>;

/** Only follow relative, same-site redirects. */
const safeNext = (next: string | null) =>
  next?.startsWith("/") && !next.startsWith("//") ? next : "/";

const LoginForm = ({ mode, onSwitch }: { mode: Mode; onSwitch: (mode: Mode) => void }) => {
  const [showPassword, setShowPassword] = useState(false);
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(mode === "signin" ? signInSchema : registerSchema),
  });

  const onSubmit = handleSubmit((values) =>
    signIn.mutate(
      mode === "signin"
        ? { mode, email: values.email, password: values.password }
        : { mode, name: values.name ?? "", email: values.email, password: values.password },
      {
        onError: (error) => {
          for (const [field, message] of Object.entries(getFieldErrors(error))) {
            if (field === "name" || field === "email" || field === "password")
              setError(field, { message });
          }
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {signIn.isError && (
        <p
          role="alert"
          className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(signIn.error)}
        </p>
      )}
      {mode === "register" && (
        <InputField
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
      )}
      <InputField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <InputField
        label="Password"
        type={showPassword ? "text" : "password"}
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        hint={
          mode === "register"
            ? "8+ characters with upper and lowercase letters and a number"
            : undefined
        }
        error={errors.password?.message}
        trailing={
          <IconButton
            icon={showPassword ? ViewOffIcon : ViewIcon}
            label={showPassword ? "Hide password" : "Show password"}
            size={18}
            onClick={() => setShowPassword((value) => !value)}
          />
        }
        {...register("password")}
      />
      <Button type="submit" size="lg" className="w-full" loading={signIn.isPending}>
        {mode === "signin" ? "Sign in" : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted">
        {mode === "signin" ? "New to TrendTrove? " : "Already have an account? "}
        <button
          type="button"
          className="link-underline text-ink"
          onClick={() => onSwitch(mode === "signin" ? "register" : "signin")}
        >
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </form>
  );
};

const LoginPage = () => {
  const [params] = useSearchParams();
  const signedIn = useIsSignedIn();
  const [mode, setMode] = useState<Mode>(params.get("mode") === "register" ? "register" : "signin");
  useDocumentTitle(mode === "signin" ? "Sign in" : "Create account");

  if (signedIn) return <Navigate to={safeNext(params.get("next"))} replace />;

  return (
    <div className="grid gap-12 py-10 lg:grid-cols-12 lg:py-16">
      <div className="mx-auto w-full max-w-md lg:col-span-5 lg:mx-0">
        <p className="caption mb-4 text-muted">Account</p>
        <h1 className="display mb-8 text-3xl">
          {mode === "signin" ? "Sign in" : "Join TrendTrove"}
        </h1>
        <div
          role="tablist"
          aria-label="Account"
          className="mb-8 grid grid-cols-2 border-b border-rule"
        >
          {(["signin", "register"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mode === tab}
              onClick={() => setMode(tab)}
              className={cn(
                "-mb-px h-11 border-b-2 text-sm transition-colors",
                mode === tab
                  ? "border-ink font-medium text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {tab === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
        <LoginForm key={mode} mode={mode} onSwitch={setMode} />
      </div>
      <figure className="hidden lg:col-span-6 lg:col-start-7 lg:block">
        <img
          src={atelier}
          alt="Folded jeans, a knit cardigan and suede boots laid flat"
          className="aspect-square w-full object-cover"
        />
        <figcaption className="caption mt-3 text-muted">
          Sign in and your bag follows you to any device
        </figcaption>
      </figure>
    </div>
  );
};

export default LoginPage;
