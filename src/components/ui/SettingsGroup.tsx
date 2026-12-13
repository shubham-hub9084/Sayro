import React from "react";

interface SettingsGroupProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export const SettingsGroup: React.FC<SettingsGroupProps> = ({
  title,
  description,
  children,
}) => {
  return (
    <section className="space-y-2.5">
      {title && (
        <div className="px-1">
          <h2 className="text-[11px] font-semibold text-ink-2 uppercase tracking-[0.06em]">
            {title}
          </h2>
          {description && (
            <p className="text-xs text-ink-3 mt-1">{description}</p>
          )}
        </div>
      )}
      <div className="bg-surface border border-line rounded-xl overflow-visible shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="divide-y divide-line">{children}</div>
      </div>
    </section>
  );
};
