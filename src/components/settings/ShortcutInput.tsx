import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { notify } from "@/stores/noticeStore";
import { formatKeyCombination } from "../../lib/utils/keyboard";
import { ResetButton } from "../ui/ResetButton";
import { SettingContainer } from "../ui/SettingContainer";
import { useSettings } from "../../hooks/useSettings";
import { useOsType } from "../../hooks/useOsType";
import { useShortcutCapture } from "../../hooks/useShortcutCapture";
import { usePressAway } from "../../hooks/usePressAway";

interface ShortcutInputProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
  shortcutId: string;
  disabled?: boolean;
}

/**
 * A binding's shortcut; click to record a new one. Clicking elsewhere cancels;
 * Escape is recorded like any key (Cancel's default is Escape).
 */
export const ShortcutInput: React.FC<ShortcutInputProps> = ({
  descriptionMode = "tooltip",
  grouped = false,
  shortcutId,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const { getSetting, updateBinding, resetBinding, isUpdating, isLoading } =
    useSettings();
  const osType = useOsType();
  const { capturing, partial, start, cancel } = useShortcutCapture(
    shortcutId,
    osType,
    { escapeCancels: shortcutId !== "cancel" },
  );
  const shortcutRef = useRef<HTMLDivElement | null>(null);

  const bindings = getSetting("bindings") || {};

  usePressAway(capturing, shortcutRef, cancel);

  // If still loading, show loading state
  if (isLoading) {
    return (
      <SettingContainer
        title={t("settings.general.shortcut.title")}
        description={t("settings.general.shortcut.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      >
        <div className="text-sm text-ink-3">
          {t("settings.general.shortcut.loading")}
        </div>
      </SettingContainer>
    );
  }

  // If no bindings are loaded, show empty state
  if (Object.keys(bindings).length === 0) {
    return (
      <SettingContainer
        title={t("settings.general.shortcut.title")}
        description={t("settings.general.shortcut.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      >
        <div className="text-sm text-ink-3">
          {t("settings.general.shortcut.none")}
        </div>
      </SettingContainer>
    );
  }

  const binding = bindings[shortcutId];
  if (!binding) {
    return (
      <SettingContainer
        title={t("settings.general.shortcut.title")}
        description={t("settings.general.shortcut.notFound")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      >
        <div className="text-sm text-ink-3">
          {t("settings.general.shortcut.none")}
        </div>
      </SettingContainer>
    );
  }

  // Get translated name and description for the binding
  const translatedName = t(
    `settings.general.shortcut.bindings.${shortcutId}.name`,
    binding.name,
  );
  const translatedDescription = t(
    `settings.general.shortcut.bindings.${shortcutId}.description`,
    binding.description,
  );

  const presets =
    shortcutId === "transcribe"
      ? osType === "macos"
        ? ["option+space", "ctrl+space", "option+shift+space", "f9"]
        : ["ctrl+space", "alt+space", "ctrl+shift+space", "f9"]
      : [];

  const handlePresetSelect = async (preset: string) => {
    if (capturing) {
      await cancel();
    }
    if (preset === binding.current_binding) return;
    try {
      await updateBinding(shortcutId, preset);
    } catch (error) {
      notify({
        title: t("settings.general.shortcut.errors.set", {
          error: String(error),
        }),
      });
    }
  };

  return (
    <SettingContainer
      title={translatedName}
      description={translatedDescription}
      descriptionMode={descriptionMode}
      grouped={grouped}
      disabled={disabled}
      layout="horizontal"
    >
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center space-x-1">
          {capturing ? (
            <div
              ref={shortcutRef}
              className="flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold border border-logo-primary bg-logo-primary/20 rounded-md"
            >
              <span>
                {partial
                  ? formatKeyCombination(partial, osType)
                  : t("settings.general.shortcut.pressKeys")}
              </span>
              <button
                type="button"
                onClick={cancel}
                aria-label={t("common.cancel", { defaultValue: "Cancel" })}
                className="p-0.5 rounded hover:bg-logo-primary/20 text-ink-2 hover:text-text transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled || isUpdating(`binding_${shortcutId}`)}
              title={t("settings.general.shortcut.clickToRecord", {
                defaultValue: "Click and press any key combination",
              })}
              className="px-2.5 py-1 text-sm font-semibold bg-wash border border-line-strong hover:bg-logo-primary/10 rounded-md cursor-pointer hover:border-logo-primary transition-colors disabled:opacity-50"
              onClick={start}
            >
              {formatKeyCombination(binding.current_binding, osType)}
            </button>
          )}
          <ResetButton
            ariaLabel={t("common.resetSetting", { setting: translatedName })}
            onClick={() => resetBinding(shortcutId)}
            disabled={isUpdating(`binding_${shortcutId}`)}
          />
        </div>

        {presets.length > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-1">
            {presets.map((preset) => {
              const isActive =
                binding.current_binding.toLowerCase() === preset.toLowerCase();
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={disabled || isUpdating(`binding_${shortcutId}`)}
                  onClick={() => void handlePresetSelect(preset)}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded border transition-colors cursor-pointer disabled:opacity-50 ${
                    isActive
                      ? "bg-logo-primary/15 border-logo-primary/50 text-text"
                      : "bg-transparent border-line-soft text-ink-3 hover:text-text hover:border-line-strong"
                  }`}
                >
                  {formatKeyCombination(preset, osType)}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </SettingContainer>
  );
};
