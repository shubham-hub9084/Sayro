import React from "react";
import { useTranslation } from "react-i18next";
import { ToggleSwitch } from "../ui/ToggleSwitch";
import { useSettings } from "../../hooks/useSettings";

interface SmartListFormattingProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

export const SmartListFormatting: React.FC<SmartListFormattingProps> =
  React.memo(({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { getSetting, updateSetting, isUpdating } = useSettings();
    const enabled = getSetting("smart_list_formatting_enabled") ?? true;

    return (
      <ToggleSwitch
        checked={enabled}
        onChange={(nextEnabled) =>
          updateSetting("smart_list_formatting_enabled", nextEnabled)
        }
        isUpdating={isUpdating("smart_list_formatting_enabled")}
        label={t("settings.advanced.smartListFormatting.title")}
        description={t("settings.advanced.smartListFormatting.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      />
    );
  });
