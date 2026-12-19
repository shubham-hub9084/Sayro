import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { getVersion } from "@tauri-apps/api/app";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { openUrl } from "@tauri-apps/plugin-opener";
import { arch, platform } from "@tauri-apps/plugin-os";
import { Check, Loader2 } from "lucide-react";
import { commands } from "@/bindings";
import { notify } from "@/stores/noticeStore";
import { useSettings } from "@/hooks/useSettings";
import {
  resolvePortableInstallerUrl,
  PORTABLE_RELEASES_URL,
} from "../../update-checker/portableInstaller";
import { SettingsGroup } from "../../ui/SettingsGroup";
import { SettingContainer } from "../../ui/SettingContainer";
import { Button } from "../../ui/Button";
import { AppDataDirectory } from "../AppDataDirectory";
import { AppLanguageSelector } from "../AppLanguageSelector";
import { ShowWhatsNewOnUpdate } from "../ShowWhatsNewOnUpdate";
import { ThemeSelector } from "../ThemeSelector";
import { LogDirectory } from "../debug";

type UpdateStatus = "idle" | "checking" | "downloading" | "up-to-date";

export const AboutSettings: React.FC = () => {
  const { t } = useTranslation();
  const { updateChecksLocked } = useSettings();
  const [version, setVersion] = useState("");
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>("idle");
  const [downloadProgress, setDownloadProgress] = useState(0);
  const downloadedBytesRef = useRef(0);
  const contentLengthRef = useRef(0);
  const upToDateTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const fetchVersion = async () => {
      try {
        const appVersion = await getVersion();
        setVersion(appVersion);
      } catch (error) {
        console.error("Failed to get app version:", error);
        setVersion("0.10.8");
      }
    };

    fetchVersion();
    return () => {
      if (upToDateTimerRef.current) {
        clearTimeout(upToDateTimerRef.current);
      }
    };
  }, []);

  const handleCheckAndUpdate = async () => {
    if (
      updateChecksLocked === true ||
      updateStatus === "checking" ||
      updateStatus === "downloading"
    ) {
      return;
    }

    if (upToDateTimerRef.current) {
      clearTimeout(upToDateTimerRef.current);
    }

    try {
      setUpdateStatus("checking");
      const update = await check();

      if (!update) {
        setUpdateStatus("up-to-date");
        upToDateTimerRef.current = setTimeout(() => {
          setUpdateStatus("idle");
        }, 4000);
        return;
      }

      const portable = await commands.isPortable();
      if (portable) {
        const url =
          resolvePortableInstallerUrl(update.rawJson, platform(), arch()) ||
          PORTABLE_RELEASES_URL;
        await openUrl(url);
        setUpdateStatus("idle");
        return;
      }

      // Automatically download and install when an update is available.
      setUpdateStatus("downloading");
      setDownloadProgress(0);
      downloadedBytesRef.current = 0;
      contentLengthRef.current = 0;

      await update.downloadAndInstall((event) => {
        if (event.event === "Started") {
          downloadedBytesRef.current = 0;
          contentLengthRef.current = event.data.contentLength ?? 0;
        } else if (event.event === "Progress") {
          downloadedBytesRef.current += event.data.chunkLength;
          const pct =
            contentLengthRef.current > 0
              ? Math.round(
                  (downloadedBytesRef.current / contentLengthRef.current) * 100,
                )
              : 0;
          setDownloadProgress(Math.min(pct, 100));
        }
      });

      await relaunch();
    } catch (error) {
      console.error("Failed to check/download update:", error);
      setUpdateStatus("idle");
      setDownloadProgress(0);
      const rawMessage = error instanceof Error ? error.message : String(error);
      const friendlyDetail = rawMessage.includes("valid release JSON")
        ? t("updater.errors.missingManifest", {
            defaultValue:
              "No update manifest (latest.json) is published on GitHub yet. Publish a release with latest.json to enable automatic updates.",
          })
        : rawMessage;
      notify({
        title: t("footer.checkForUpdates"),
        detail: friendlyDetail,
      });
    }
  };

  const renderUpdateButtonLabel = () => {
    if (updateStatus === "checking") {
      return (
        <span className="inline-flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          <span>{t("footer.checkingUpdates")}</span>
        </span>
      );
    }
    if (updateStatus === "downloading") {
      return (
        <span className="inline-flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          <span>
            {downloadProgress > 0 && downloadProgress < 100
              ? t("footer.downloading", {
                  progress: downloadProgress.toString().padStart(3),
                })
              : downloadProgress === 100
                ? t("footer.installing")
                : t("footer.preparing")}
          </span>
        </span>
      );
    }
    if (updateStatus === "up-to-date") {
      return (
        <span className="inline-flex items-center gap-1.5 text-moss">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t("footer.upToDate")}</span>
        </span>
      );
    }
    return <span>{t("footer.checkForUpdates")}</span>;
  };

  return (
    <div data-tour-id="about-preferences" className="max-w-3xl w-full mx-auto space-y-6">
      {/* Stitch Identity Block */}
      <div className="rounded-[12px] bg-surface border border-line p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/icons/sayro/sayro-44.png"
            alt="Sayro"
            className="w-11 h-11 rounded-[12px] object-cover shrink-0"
          />
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line i18next/no-literal-string */}
              <h1 className="text-[16px] font-semibold leading-[22px] tracking-[-0.2px] text-text">
                Sayro
              </h1>
              {/* eslint-disable-next-line i18next/no-literal-string */}
              <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-[6px] bg-surface-high border border-line text-ink-2 tabular-nums">
                v{version || "1.0.1"}
              </span>
            </div>
            <p className="text-[12px] leading-[17px] text-ink-2">
              {t("settings.about.subtitle", {
                defaultValue: "Local AI voice dictation for Windows.",
              })}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={
            updateChecksLocked === true ||
            updateStatus === "checking" ||
            updateStatus === "downloading"
          }
          onClick={handleCheckAndUpdate}
          className="shrink-0"
        >
          {renderUpdateButtonLabel()}
        </Button>
      </div>

      <SettingsGroup title={t("settings.about.title")}>
        <AppLanguageSelector descriptionMode="inline" grouped={true} />
        <ThemeSelector descriptionMode="inline" grouped={true} />
        <SettingContainer
          title={t("settings.about.version.title")}
          description={t("settings.about.version.description")}
          descriptionMode="inline"
          grouped={true}
        >
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="text-sm font-mono">v{version || "1.0.1"}</span>
        </SettingContainer>

        <ShowWhatsNewOnUpdate descriptionMode="inline" grouped={true} />

        <AppDataDirectory descriptionMode="inline" grouped={true} />
        <LogDirectory descriptionMode="inline" grouped={true} />
      </SettingsGroup>
    </div>
  );
};
