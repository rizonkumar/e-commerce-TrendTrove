import { Link, type LinkProps } from "react-router";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { buttonClass, type Size, type Variant } from "./button-styles";
import { Spinner } from "./Spinner";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: ReactNode;
}

export const Button = ({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={buttonClass(variant, size, className)}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...props}
  >
    {loading && <Spinner />}
    {children}
  </button>
);

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
}

export const ButtonLink = ({ variant, size, className, ...props }: ButtonLinkProps) => (
  <Link
    className={buttonClass(variant, size, typeof className === "string" ? className : undefined)}
    {...props}
  />
);
