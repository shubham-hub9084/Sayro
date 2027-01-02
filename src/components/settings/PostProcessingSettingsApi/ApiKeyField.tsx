import React, { useEffect, useRef, useState } from "react";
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
    const debounceRef = useRef<ReturnType<typeof setTimeout>>();

    // Sync with prop changes
    useEffect(() => {
      setLocalValue(value);
    }, [value]);

    useEffect(() => () => clearTimeout(debounceRef.current), []);

    return (
      <Input
        type="password"
        value={localValue}
        onChange={(event) => {
          const next = event.target.value;
          setLocalValue(next);
          clearTimeout(debounceRef.current);
          const trimmed = next.trim();
          // Auto-save and trigger model auto-detect shortly after pasting a key.
          if (trimmed.length >= 16 && trimmed !== value.trim()) {
            debounceRef.current = setTimeout(() => {
              onBlur(trimmed);
            }, 650);
          }
        }}
        onBlur={() => {
          clearTimeout(debounceRef.current);
          onBlur(localValue);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            clearTimeout(debounceRef.current);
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
