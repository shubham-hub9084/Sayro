import React from "react";
import { useTranslation } from "react-i18next";
import { ToggleSwitch } from "../ui/ToggleSwitch";
import { useSettings } from "../../hooks/useSettings";

interface DeveloperModeProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

export const DeveloperMode: React.FC<DeveloperModeProps> = React.memo(
  ({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { getSetting, updateSetting, isUpdating } = useSettings();
    const enabled = getSetting("developer_mode_enabled") ?? true;

    return (
      <ToggleSwitch
        checked={enabled}
        onChange={(nextEnabled) =>
          updateSetting("developer_mode_enabled", nextEnabled)
        }
        isUpdating={isUpdating("developer_mode_enabled")}
        label={t("settings.advanced.developerMode.title")}
        description={t("settings.advanced.developerMode.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      />
    );
  },
);
