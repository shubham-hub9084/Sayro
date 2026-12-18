import React from "react";
import { useTranslation } from "react-i18next";
import { type } from "@tauri-apps/plugin-os";
import { MicrophoneSelector } from "../MicrophoneSelector";
import { ChannelSelector } from "../ChannelSelector";
import { ShortcutInput } from "../ShortcutInput";
import { SettingsGroup } from "../../ui/SettingsGroup";
import { OutputDeviceSelector } from "../OutputDeviceSelector";
import { ShortcutActivationSetting } from "../ShortcutActivation";
import { AudioFeedback } from "../AudioFeedback";
import { useSettings } from "../../../hooks/useSettings";
import { VolumeSlider } from "../VolumeSlider";
import { MuteWhileRecording } from "../MuteWhileRecording";
import { ModelSettingsCard } from "./ModelSettingsCard";
import { PreferredLanguages } from "../PreferredLanguages";
import { ChineseScriptSetting } from "../ChineseScript";
import { isChinese } from "@/lib/utils/languageSuggestions";

export const GeneralSettings: React.FC = () => {
  const { t } = useTranslation();
  const { audioFeedbackEnabled, getSetting } = useSettings();
  const isLinux = type() === "linux";
  // Only for Chinese speakers, or anyone who already picked a script.
  const speaksChinese =
    (getSetting("spoken_languages") ?? []).some(isChinese) ||
    (getSetting("chinese_script") ?? "as_transcribed") !== "as_transcribed";
  return (
    <div className="max-w-3xl w-full mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-semibold leading-[32px] tracking-[-0.4px] text-text">
          {t("sidebar.general")}
        </h1>
        <p className="text-[12px] leading-[17px] text-ink-2">
          {t("settings.general.subtitle", {
            defaultValue:
              "Configure global dictation shortcuts, recognition languages, and audio devices.",
          })}
        </p>
      </div>
      <SettingsGroup title={t("settings.general.title")}>
        <div data-tour-id="general-shortcuts">
          <ShortcutInput shortcutId="transcribe" grouped={true} />
        </div>
        <div data-tour-id="general-activation">
          <ShortcutActivationSetting descriptionMode="inline" grouped={true} />
        </div>
        {/* Cancel shortcut remains hidden on Linux because of dynamic shortcut instability. */}
        {!isLinux && <ShortcutInput shortcutId="cancel" grouped={true} />}
      </SettingsGroup>
      <div data-tour-id="general-languages" className="space-y-6">
        <SettingsGroup title={t("settings.languages.title")}>
          <PreferredLanguages descriptionMode="inline" grouped={true} />
          {speaksChinese && (
            <ChineseScriptSetting descriptionMode="inline" grouped={true} />
          )}
        </SettingsGroup>
        <ModelSettingsCard />
      </div>
      <div data-tour-id="general-sound">
        <SettingsGroup title={t("settings.sound.title")}>
          <MicrophoneSelector descriptionMode="inline" grouped={true} />
          <ChannelSelector descriptionMode="inline" grouped={true} />
          <MuteWhileRecording descriptionMode="inline" grouped={true} />
          <AudioFeedback descriptionMode="inline" grouped={true} />
          <OutputDeviceSelector
            descriptionMode="inline"
            grouped={true}
            disabled={!audioFeedbackEnabled}
          />
          <VolumeSlider disabled={!audioFeedbackEnabled} />
        </SettingsGroup>
      </div>
    </div>
  );
};
