import React from "react";
import { useTranslation } from "react-i18next";
import { SlidersAnimatedIcon } from "@/components/icons/AnimatedNavIcons";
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
    <div className="max-w-3xl w-full mx-auto space-y-5 pb-2">
      <div
        className="help-enter flex flex-col gap-0.5"
        style={{ "--stagger": 0 } as React.CSSProperties}
      >
        <div
          className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]"
          style={{ color: "var(--guide-general)" }}
        >
          <SlidersAnimatedIcon className="h-3.5 w-3.5" />
          {t("settings.general.eyebrow", {
            defaultValue: "Shortcuts & Audio",
          })}
        </div>
        <h1 className="text-[24px] font-semibold leading-[28px] tracking-[-0.45px] text-text">
          {t("sidebar.general")}
        </h1>
      </div>
      <div
        className="help-enter"
        style={{ "--stagger": 1 } as React.CSSProperties}
      >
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
      </div>
      <div
        data-tour-id="general-languages"
        className="help-enter space-y-5"
        style={{ "--stagger": 2 } as React.CSSProperties}
      >
        <SettingsGroup title={t("settings.languages.title")}>
          <PreferredLanguages descriptionMode="inline" grouped={true} />
          {speaksChinese && (
            <ChineseScriptSetting descriptionMode="inline" grouped={true} />
          )}
        </SettingsGroup>
        <ModelSettingsCard />
      </div>
      <div
        data-tour-id="general-sound"
        className="help-enter"
        style={{ "--stagger": 3 } as React.CSSProperties}
      >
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
