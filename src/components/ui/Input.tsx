import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "compact";
}

export const Input: React.FC<InputProps> = ({
  className = "",
  variant = "default",
  disabled,
  ...props
}) => {
  const baseClasses =
    "text-[13px] font-medium text-text placeholder:text-ink-3 bg-surface border border-line rounded-[10px] text-start transition-colors duration-150";

  const interactiveClasses = disabled
    ? "opacity-55 cursor-not-allowed bg-wash border-line"
    : "hover:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/40 focus-visible:border-logo-primary";

  const variantClasses = {
    default: "h-9 px-3",
    compact: "h-8 px-2.5 text-[12.5px]",
  } as const;

  return (
    <input
      className={`${baseClasses} ${variantClasses[variant]} ${interactiveClasses} ${className}`}
      disabled={disabled}
      {...props}
    />
  );
};
