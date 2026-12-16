import React from "react";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Names the switch for assistive tech when no visible label points at it. */
  ariaLabel?: string;
  /** The id of a visible label that names the switch. */
  ariaLabelledBy?: string;
}

/** The on/off switch on its own; ToggleSwitch puts it in a settings row. */
export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  ariaLabelledBy,
}) => {
  return (
    <label
      className={`flex items-center ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        value=""
        className="sr-only peer"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="relative w-9 h-5 bg-surface-highest border border-line peer-checked:border-transparent peer-focus:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-logo-primary rounded-full peer peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4 after:content-[''] after:absolute after:top-[1px] after:start-[1px] after:bg-white after:shadow-[0_1px_2px_rgba(0,0,0,0.25)] after:rounded-full after:h-4 after:w-4 after:transition-transform after:duration-150 after:ease-out peer-checked:bg-background-ui peer-disabled:opacity-45"></div>
    </label>
  );
};
