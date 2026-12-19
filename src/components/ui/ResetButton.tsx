import React from "react";
import ResetIcon from "../icons/ResetIcon";

interface ResetButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  children?: React.ReactNode;
}

export const ResetButton: React.FC<ResetButtonProps> = React.memo(
  ({ onClick, disabled = false, className = "", ariaLabel, children }) => (
    <button
      type="button"
      aria-label={ariaLabel}
      className={`h-8 w-8 inline-flex items-center justify-center rounded-[10px] border border-transparent transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/50 ${
        disabled
          ? "opacity-40 cursor-not-allowed text-ink-3"
          : "text-ink-3 hover:text-text hover:bg-wash hover:border-line active:bg-line/80 cursor-pointer"
      } ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children ?? <ResetIcon />}
    </button>
  ),
);
