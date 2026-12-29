import React from "react";
import { useTranslation } from "react-i18next";
import { CogAnimatedIcon } from "@/components/icons/AnimatedNavIcons";
import { ShowOverlay } from "../ShowOverlay";
import { ModelUnloadTimeoutSetting } from "../ModelUnloadTimeout";
import { CustomWords } from "../CustomWords";
import { SettingsGroup } from "../../ui/SettingsGroup";
import { SettingContainer } from "../../ui/SettingContainer";
import { Button } from "../../ui/Button";
import { StartHidden } from "../StartHidden";
import { AutostartToggle } from "../AutostartToggle";
import { ShowTrayIcon } from "../ShowTrayIcon";
import { PasteMethodSetting } from "../PasteMethod";
import { TypingToolSetting } from "../TypingTool";
import { ClipboardHandlingSetting } from "../ClipboardHandling";
import { AutoSubmit } from "../AutoSubmit";
import { PostProcessingToggle } from "../PostProcessingToggle";
import { AppendTrailingSpace } from "../AppendTrailingSpace";
import { HistoryLimit } from "../HistoryLimit";
import { RecordingRetentionPeriodSelector } from "../RecordingRetentionPeriod";
import { ExperimentalToggle } from "../ExperimentalToggle";
import { useSettings } from "../../../hooks/useSettings";
import { KeyboardImplementationSelector } from "../debug/KeyboardImplementationSelector";
import { VoiceActivityDetection } from "../VoiceActivityDetection";
import { LongFormChunking } from "../LongFormChunking";
import { LanguageDetection } from "../LanguageDetection";
import { AccelerationSelector } from "../AccelerationSelector";
import { LazyStreamClose } from "../LazyStreamClose";
import { AirPodsMode } from "../AirPodsMode";
import { FillerWordRemoval } from "../FillerWordRemoval";
import { SmartListFormatting } from "../SmartListFormatting";
import { DeveloperMode } from "../DeveloperMode";
import { VoicePunctuation } from "../VoicePunctuation";
import { VadBackendSelector } from "../VadBackendSelector";

interface AdvancedSettingsProps {
  onManageCustomWords?: () => void;
}

export const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
  onManageCustomWords,
}) => {
  const { t } = useTranslation();
  const { getSetting } = useSettings();
  const experimentalEnabled = getSetting("experimental_enabled") || false;
  const customWordsCount = (getSetting("custom_words") ?? []).length;

  return (
    <div className="max-w-3xl w-full mx-auto space-y-5 pb-2">
      <div
        className="help-enter flex flex-col gap-0.5"
        style={{ "--stagger": 0 } as React.CSSProperties}
      >
        <div
          className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]"
          style={{ color: "var(--guide-advanced)" }}
        >
          <CogAnimatedIcon className="h-3.5 w-3.5" />
          {t("settings.advanced.eyebrow", {
            defaultValue: "System & Performance",
          })}
        </div>
        <h1 className="text-[24px] font-semibold leading-[28px] tracking-[-0.45px] text-text">
          {t("sidebar.advanced")}
        </h1>
      </div>
      <div
        data-tour-id="advanced-app-lifecycle"
        className="help-enter"
        style={{ "--stagger": 1 } as React.CSSProperties}
      >
        <SettingsGroup title={t("settings.advanced.groups.app")}>
          <StartHidden descriptionMode="inline" grouped={true} />
          <AutostartToggle descriptionMode="inline" grouped={true} />
          <ShowTrayIcon descriptionMode="inline" grouped={true} />
          <div data-tour-id="advanced-overlay">
            <ShowOverlay descriptionMode="inline" grouped={true} />
          </div>
          <ModelUnloadTimeoutSetting descriptionMode="inline" grouped={true} />
          <ExperimentalToggle descriptionMode="inline" grouped={true} />
        </SettingsGroup>
      </div>

      <div
        data-tour-id="advanced-output"
        className="help-enter"
        style={{ "--stagger": 2 } as React.CSSProperties}
      >
        <SettingsGroup title={t("settings.advanced.groups.output")}>
          <PasteMethodSetting descriptionMode="inline" grouped={true} />
          <TypingToolSetting descriptionMode="inline" grouped={true} />
          <ClipboardHandlingSetting descriptionMode="inline" grouped={true} />
          <AutoSubmit descriptionMode="inline" grouped={true} />
        </SettingsGroup>
      </div>

      <div
        data-tour-id="advanced-transcription"
        className="help-enter space-y-5"
        style={{ "--stagger": 3 } as React.CSSProperties}
      >
        <SettingsGroup title={t("settings.advanced.groups.transcription")}>
          <VoiceActivityDetection descriptionMode="inline" grouped={true} />
          <LongFormChunking descriptionMode="inline" grouped={true} />
          <FillerWordRemoval descriptionMode="inline" grouped={true} />
          <SmartListFormatting descriptionMode="inline" grouped={true} />
          <DeveloperMode descriptionMode="inline" grouped={true} />
          <VoicePunctuation descriptionMode="inline" grouped={true} />
          {onManageCustomWords ? (
            <SettingContainer
              title={t("settings.advanced.customWords.title")}
              description={t("settings.advanced.customWordsSummary", {
                count: customWordsCount,
                defaultValue: `${customWordsCount} vocabulary terms active. Manage terms in Post Processing.`,
              })}
              descriptionMode="inline"
              grouped={true}
            >
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onManageCustomWords}
              >
                {t("settings.advanced.manage", { defaultValue: "Manage" })}
              </Button>
            </SettingContainer>
          ) : (
            <CustomWords descriptionMode="inline" grouped />
          )}
          <AppendTrailingSpace descriptionMode="inline" grouped={true} />
        </SettingsGroup>

        <SettingsGroup title={t("settings.advanced.groups.history")}>
          <HistoryLimit descriptionMode="inline" grouped={true} />
          <RecordingRetentionPeriodSelector
            descriptionMode="inline"
            grouped={true}
          />
        </SettingsGroup>
      </div>

      {experimentalEnabled && (
        <div data-tour-id="advanced-experimental">
          <SettingsGroup title={t("settings.advanced.groups.experimental")}>
            <PostProcessingToggle descriptionMode="inline" grouped={true} />
            <KeyboardImplementationSelector
              descriptionMode="inline"
              grouped={true}
            />
            <AccelerationSelector descriptionMode="inline" grouped={true} />
            <LazyStreamClose descriptionMode="inline" grouped={true} />
            <AirPodsMode descriptionMode="inline" grouped={true} />
            <VadBackendSelector descriptionMode="inline" grouped={true} />
            <LanguageDetection descriptionMode="inline" grouped={true} />
          </SettingsGroup>
        </div>
      )}
    </div>
  );
};
