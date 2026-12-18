import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "success";
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "primary",
  className = "",
}) => {
  const variantClasses = {
    primary: "bg-background-ui text-white",
    secondary: "bg-secondary-container text-on-secondary-container",
    success: "bg-moss-wash text-moss border border-moss/25",
  };

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-[6px] text-[11px] font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
