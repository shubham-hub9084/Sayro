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
        <div className="px-0.5">
          <h2 className="text-[16px] font-semibold leading-[22px] tracking-[-0.2px] text-text">
            {title}
          </h2>
          {description && (
            <p className="text-[12px] leading-[17px] text-ink-2 mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="bg-surface border border-line rounded-[12px] overflow-visible shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
        <div className="divide-y divide-line">{children}</div>
      </div>
    </section>
  );
};
