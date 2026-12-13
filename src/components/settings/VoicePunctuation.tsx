import React from "react";
import { useTranslation } from "react-i18next";
import { ToggleSwitch } from "../ui/ToggleSwitch";
import { useSettings } from "../../hooks/useSettings";

interface VoicePunctuationProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

export const VoicePunctuation: React.FC<VoicePunctuationProps> = React.memo(
  ({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { getSetting, updateSetting, isUpdating } = useSettings();
    const enabled = getSetting("voice_punctuation_enabled") ?? true;

    return (
      <ToggleSwitch
        checked={enabled}
        onChange={(nextEnabled) =>
          updateSetting("voice_punctuation_enabled", nextEnabled)
        }
        isUpdating={isUpdating("voice_punctuation_enabled")}
        label={t("settings.advanced.voicePunctuation.title")}
        description={t("settings.advanced.voicePunctuation.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      />
    );
  },
);
