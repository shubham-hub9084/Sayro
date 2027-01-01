import React from "react";
import { InfoTooltip } from "./InfoTooltip";

interface SettingContainerProps {
  title: string;
  description: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
  layout?: "horizontal" | "stacked";
  disabled?: boolean;
  tooltipPosition?: "top" | "bottom";
  /** Horizontal only: the control takes the row's free width, for content that fits itself to it. */
  grow?: boolean;
}

export const SettingContainer: React.FC<SettingContainerProps> = ({
  title,
  description,
  badge,
  children,
  descriptionMode = "tooltip",
  grouped = false,
  layout = "horizontal",
  disabled = false,
  tooltipPosition = "top",
  grow = false,
}) => {
  const info = (
    <InfoTooltip
      text={description}
      placement={tooltipPosition === "bottom" ? "below" : "above"}
    />
  );

  const containerClasses = grouped
    ? "px-4 py-3.5 transition-colors duration-150 hover:bg-surface-high/20 first:rounded-t-2xl last:rounded-b-2xl"
    : "studio-group-card px-4 py-3.5 rounded-2xl border border-line";

  if (layout === "stacked") {
    if (descriptionMode === "tooltip") {
      return (
        <div className={containerClasses}>
          <div className="flex items-center gap-2 mb-2">
            <h3
              className={`text-[13.5px] font-medium leading-[19px] text-text ${disabled ? "opacity-45" : ""}`}
            >
              {title}
            </h3>
            {info}
          </div>
          <div className="w-full">{children}</div>
        </div>
      );
    }

    return (
      <div className={containerClasses}>
        <div className="mb-2">
          <h3
            className={`text-[13.5px] font-medium leading-[19px] text-text ${disabled ? "opacity-45" : ""}`}
          >
            {title}
          </h3>
          <p
            className={`text-[12px] leading-[17px] text-ink-2 mt-0.5 ${disabled ? "opacity-45" : ""}`}
          >
            {description}
          </p>
        </div>
        <div className="w-full">{children}</div>
      </div>
    );
  }

  // Horizontal layout (default)
  const horizontalContainerClasses = `${
    grouped
      ? "flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2.5 min-h-[54px] px-4 py-3 transition-colors duration-150 hover:bg-surface-high/20 first:rounded-t-2xl last:rounded-b-2xl"
      : "studio-group-card flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2.5 min-h-[54px] px-4 py-3 rounded-2xl border border-line"
  }`;
  const titleClasses = grow
    ? "min-w-0 flex-1 sm:max-w-2/3"
    : "min-w-0 flex-1";
  const controlClasses = grow
    ? "relative flex min-w-0 w-full sm:w-auto sm:flex-1 justify-end"
    : "relative max-w-full shrink-0";

  if (descriptionMode === "tooltip") {
    return (
      <div className={horizontalContainerClasses}>
        <div className={titleClasses}>
          <div className="flex items-center gap-2">
            <h3
              className={`text-[13.5px] font-medium leading-[19px] text-text ${disabled ? "opacity-45" : ""}`}
            >
              {title}
            </h3>
            {info}
          </div>
        </div>
        <div className={controlClasses}>{children}</div>
      </div>
    );
  }

  return (
    <div className={horizontalContainerClasses}>
      <div className={titleClasses}>
        <div className="flex items-center gap-2">
          <h3
            className={`text-[13.5px] font-medium leading-[19px] text-text ${disabled ? "opacity-45" : ""}`}
          >
            {title}
          </h3>
          {badge}
        </div>
        <p
          className={`text-[12px] leading-[17px] text-ink-2 mt-0.5 ${disabled ? "opacity-45" : ""}`}
        >
          {description}
        </p>
      </div>
      <div className={controlClasses}>{children}</div>
    </div>
  );
};
