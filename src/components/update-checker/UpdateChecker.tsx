import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { listen } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import { arch, platform } from "@tauri-apps/plugin-os";
import { ArrowDownToLine, Sparkles, X } from "lucide-react";
import { ProgressBar } from "../shared";
import { useSettings } from "../../hooks/useSettings";
import { commands } from "../../bindings";
import {
  resolvePortableInstallerUrl,
  PORTABLE_RELEASES_URL,
} from "./portableInstaller";

interface UpdateCheckerProps {
  className?: string;
}

const AUTO_CHECK_INTERVAL_MS = 30 * 60 * 1000;
const FOCUS_CHECK_THROTTLE_MS = 5 * 60 * 1000;

const UpdateChecker: React.FC<UpdateCheckerProps> = ({ className = "" }) => {
  const { t } = useTranslation();
  // Update checking state
  const [isChecking, setIsChecking] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [showUpToDate, setShowUpToDate] = useState(false);
  const [showPortableUpdateDialog, setShowPortableUpdateDialog] =
    useState(false);
  const [portableInstallerUrl, setPortableInstallerUrl] = useState<string>(
    PORTABLE_RELEASES_URL,
  );

  const { settings, isLoading, updateChecksLocked } = useSettings();
  // Wait for the lock state too (null = not loaded yet), otherwise the first
  // render could fire an update check before SAYRO_DISABLE_UPDATER is known.
  const settingsLoaded =
    !isLoading && settings !== null && updateChecksLocked !== null;
  // Forced-off by system configuration (SAYRO_DISABLE_UPDATER) overrides the
  // stored preference without persisting it, mirroring the backend's effective
  // updater state.
  const updateChecksEnabled =
    (settings?.update_checks_enabled ?? false) && updateChecksLocked === false;

  const upToDateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const isManualCheckRef = useRef(false);
  const lastCheckAtRef = useRef(0);
  const downloadedBytesRef = useRef(0);
  const contentLengthRef = useRef(0);
  const isCheckingRef = useRef(false);

  useEffect(() => {
    // Wait for settings to load before doing anything
    if (!settingsLoaded) return;

    if (!updateChecksEnabled) {
      if (upToDateTimeoutRef.current) {
        clearTimeout(upToDateTimeoutRef.current);
      }
      setIsChecking(false);
      setUpdateAvailable(false);
      setAvailableVersion(null);
      setShowUpToDate(false);
      return;
    }

    checkForUpdates();

    // Background polling so running instances catch new releases promptly
    const pollId = setInterval(() => {
      checkForUpdates();
    }, AUTO_CHECK_INTERVAL_MS);

    // Check when window regains focus (throttled to avoid excessive requests)
    const onFocus = () => {
      if (Date.now() - lastCheckAtRef.current >= FOCUS_CHECK_THROTTLE_MS) {
        checkForUpdates();
      }
    };
    window.addEventListener("focus", onFocus);

    // Listen for update check events
    const updateUnlisten = listen("check-for-updates", () => {
      handleManualUpdateCheck();
    });

    return () => {
      clearInterval(pollId);
      window.removeEventListener("focus", onFocus);
      if (upToDateTimeoutRef.current) {
        clearTimeout(upToDateTimeoutRef.current);
      }
      updateUnlisten.then((fn) => fn());
    };
  }, [settingsLoaded, updateChecksEnabled]);

  // Update checking functions
  const checkForUpdates = async () => {
    if (!updateChecksEnabled || isCheckingRef.current) return;

    try {
      isCheckingRef.current = true;
      lastCheckAtRef.current = Date.now();
      setIsChecking(true);
      const update = await check();

      if (update) {
        setUpdateAvailable(true);
        setAvailableVersion(update.version);
        setShowUpToDate(false);
        // Portable installs can't self-update in place — the manual dialog links
        // straight at the matching installer from this manifest instead.
        setPortableInstallerUrl(
          resolvePortableInstallerUrl(update.rawJson, platform(), arch()),
        );
      } else {
        setUpdateAvailable(false);
        setAvailableVersion(null);

        if (isManualCheckRef.current) {
          setShowUpToDate(true);
          if (upToDateTimeoutRef.current) {
            clearTimeout(upToDateTimeoutRef.current);
          }
          upToDateTimeoutRef.current = setTimeout(() => {
            setShowUpToDate(false);
          }, 3000);
        }
      }
    } catch (error) {
      console.error("Failed to check for updates:", error);
    } finally {
      isCheckingRef.current = false;
      setIsChecking(false);
      isManualCheckRef.current = false;
    }
  };

  const handleManualUpdateCheck = () => {
    if (!updateChecksEnabled) return;
    isManualCheckRef.current = true;
    checkForUpdates();
  };

  const installUpdate = async () => {
    if (!updateChecksEnabled) return;

    try {
      const portable = await commands.isPortable();
      if (portable) {
        setShowPortableUpdateDialog(true);
        return;
      }

      setIsInstalling(true);
      setDownloadProgress(0);
      downloadedBytesRef.current = 0;
      contentLengthRef.current = 0;
      const update = await check();

      if (!update) {
        return;
      }

      await update.downloadAndInstall((event) => {
        switch (event.event) {
          case "Started":
            downloadedBytesRef.current = 0;
            contentLengthRef.current = event.data.contentLength ?? 0;
            break;
          case "Progress":
            downloadedBytesRef.current += event.data.chunkLength;
            const progress =
              contentLengthRef.current > 0
                ? Math.round(
                    (downloadedBytesRef.current / contentLengthRef.current) *
                      100,
                  )
                : 0;
            setDownloadProgress(Math.min(progress, 100));
            break;
        }
      });
      await relaunch();
    } catch (error) {
      console.error("Failed to install update:", error);
    } finally {
      setIsInstalling(false);
      setDownloadProgress(0);
      downloadedBytesRef.current = 0;
      contentLengthRef.current = 0;
    }
  };

  // Update status functions
  const getUpdateStatusText = () => {
    if (!updateChecksEnabled) {
      return t("footer.updateCheckingDisabled");
    }
    if (isInstalling) {
      return downloadProgress > 0 && downloadProgress < 100
        ? t("footer.downloading", {
            progress: downloadProgress.toString().padStart(3),
          })
        : downloadProgress === 100
          ? t("footer.installing")
          : t("footer.preparing");
    }
    if (isChecking) return t("footer.checkingUpdates");
    if (showUpToDate) return t("footer.upToDate");
    if (updateAvailable) return t("footer.updateAvailableShort");
    return t("footer.checkForUpdates");
  };

  const getUpdateStatusAction = () => {
    if (!updateChecksEnabled) return undefined;
    if (updateAvailable && !isInstalling) return installUpdate;
    if (!isChecking && !isInstalling && !updateAvailable)
      return handleManualUpdateCheck;
    return undefined;
  };

  const isUpdateDisabled = !updateChecksEnabled || isChecking || isInstalling;
  const isUpdateClickable =
    !isUpdateDisabled && (updateAvailable || (!isChecking && !showUpToDate));

  // When no installer could be resolved for this target the button falls back to
  // the releases index, so the dialog has to say "browse" rather than "download".
  const hasDirectInstaller = portableInstallerUrl !== PORTABLE_RELEASES_URL;

  const showUpdateToast =
    updateChecksEnabled &&
    ((updateAvailable && availableVersion !== dismissedVersion) ||
      isInstalling);

  return (
    <>
      {showUpdateToast && (
        <div
          role="status"
          aria-live="polite"
          className="sayro-update-toast fixed bottom-12 right-5 z-50 w-80 rounded-2xl border border-line-strong bg-background/90 backdrop-blur-xl shadow-2xl p-3.5"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-logo-primary/15 text-logo-primary">
              {isInstalling ? (
                <ArrowDownToLine className="h-4 w-4 animate-bounce" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-text truncate">
                  {isInstalling
                    ? t("updater.toast.installingTitle", {
                        defaultValue: "Updating Sayro...",
                      })
                    : t("updater.toast.availableTitle", {
                        version: availableVersion ?? "",
                        defaultValue: availableVersion
                          ? `Sayro v${availableVersion} is ready`
                          : "Update available",
                      })}
                </p>
                {!isInstalling && (
                  <button
                    type="button"
                    onClick={() => setDismissedVersion(availableVersion)}
                    aria-label={t("common.close")}
                    className="rounded-md p-0.5 text-ink-3 hover:bg-wash hover:text-text transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-0.5 text-[12px] leading-snug text-ink-2">
                {isInstalling
                  ? downloadProgress > 0 && downloadProgress < 100
                    ? t("updater.toast.downloading", {
                        progress: downloadProgress,
                        defaultValue: `Downloading update (${downloadProgress}%)...`,
                      })
                    : t("updater.toast.restarting", {
                        defaultValue: "Installing and restarting Sayro...",
                      })
                  : t("updater.toast.description", {
                      defaultValue:
                        "A new version of Sayro is ready to install.",
                    })}
              </p>

              {isInstalling ? (
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-wash">
                  <div
                    className="h-full rounded-full bg-logo-primary transition-all duration-200 ease-out"
                    style={{
                      width: `${Math.max(downloadProgress, 8)}%`,
                    }}
                  />
                </div>
              ) : (
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void installUpdate()}
                    className="rounded-lg bg-background-ui px-3 py-1 text-[12px] font-medium text-white hover:bg-background-ui/85 transition-colors cursor-pointer"
                  >
                    {t("updater.toast.updateNow", {
                      defaultValue: "Update Now",
                    })}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedVersion(availableVersion)}
                    className="rounded-lg px-2.5 py-1 text-[12px] font-medium text-ink-2 hover:bg-wash hover:text-text transition-colors cursor-pointer"
                  >
                    {t("updater.toast.later", { defaultValue: "Later" })}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showPortableUpdateDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        >
          <div className="bg-background border border-line rounded-lg p-6 max-w-md w-full mx-4 space-y-4">
            <h2 className="text-base font-semibold">
              {t("footer.portableUpdateTitle")}
            </h2>
            <p className="text-sm text-ink-2">
              {hasDirectInstaller
                ? t("footer.portableUpdateMessage")
                : t("footer.portableUpdateBrowseMessage")}
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                className="px-3 py-1.5 text-sm rounded border border-line hover:bg-wash transition-colors"
                onClick={() => setShowPortableUpdateDialog(false)}
              >
                {t("common.close")}
              </button>
              <button
                type="button"
                className="px-3 py-1.5 text-sm rounded bg-background-ui text-white hover:bg-background-ui/85 transition-colors"
                onClick={() => {
                  void openUrl(portableInstallerUrl).catch((err) => {
                    console.error("Failed to open release URL:", err);
                  });
                  setShowPortableUpdateDialog(false);
                }}
              >
                {hasDirectInstaller
                  ? t("footer.portableUpdateButton")
                  : t("footer.portableUpdateBrowseButton")}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className={`flex items-center gap-3 ${className}`}>
        {isUpdateClickable ? (
          <button
            onClick={getUpdateStatusAction()}
            disabled={isUpdateDisabled}
            className={`transition-colors disabled:opacity-50 tabular-nums ${
              updateAvailable
                ? "text-logo-primary hover:text-logo-primary font-medium"
                : "text-ink-2 hover:text-text"
            }`}
          >
            {getUpdateStatusText()}
          </button>
        ) : (
          <span className="text-ink-2 tabular-nums">
            {getUpdateStatusText()}
          </span>
        )}

        {isInstalling && downloadProgress > 0 && downloadProgress < 100 && (
          <ProgressBar
            progress={[
              {
                id: "update",
                percentage: downloadProgress,
              },
            ]}
            size="large"
          />
        )}
      </div>
    </>
  );
};

export default UpdateChecker;
