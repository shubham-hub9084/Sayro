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
          <h2 className="text-[14px] font-semibold leading-[20px] tracking-[-0.15px] text-text">
            {title}
          </h2>
          {description && (
            <p className="text-[12px] leading-[17px] text-ink-3 mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="studio-group-card border border-line rounded-2xl overflow-visible">
        <div className="divide-y divide-line/80">{children}</div>
      </div>
    </section>
  );
};
