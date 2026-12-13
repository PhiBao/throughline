import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "tertiary";

const variants: Record<Variant, string> = {
  primary:
    "border border-evergreen bg-evergreen text-paper hover:bg-evergreen-deep hover:border-evergreen-deep",
  secondary:
    "border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
  tertiary:
    "border border-transparent text-evergreen underline underline-offset-4 hover:text-evergreen-deep",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[3px] px-4 py-2 text-[13px] font-medium leading-5 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
