import React, { useState } from "react";
import { Input } from "../../ui/Input";

interface ApiKeyFieldProps {
  value: string;
  onBlur: (value: string) => void;
  disabled: boolean;
  placeholder?: string;
  className?: string;
}

export const ApiKeyField: React.FC<ApiKeyFieldProps> = React.memo(
  ({ value, onBlur, disabled, placeholder, className = "" }) => {
    const [localValue, setLocalValue] = useState(value);

    // Sync with prop changes
    React.useEffect(() => {
      setLocalValue(value);
    }, [value]);

    return (
      <Input
        type="password"
        value={localValue}
        onChange={(event) => setLocalValue(event.target.value)}
        onBlur={() => onBlur(localValue)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onBlur(localValue);
            event.currentTarget.blur();
          }
        }}
        placeholder={placeholder}
        variant="compact"
        disabled={disabled}
        className={`w-full sm:flex-1 sm:min-w-[220px] max-w-full ${className}`}
      />
    );
  },
);

ApiKeyField.displayName = "ApiKeyField";
