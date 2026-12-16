import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { FileAudio } from "lucide-react";
import { transcribeFiles } from "./settings/history/transcribeFiles";

interface FileDropOverlayProps {
  // Called as files are dropped, to show them in History.
  onDropped: () => void;
}

const SUPPORTED_FORMATS = [".WAV", ".MP3", ".M4A", ".FLAC"] as const;

// Files dropped anywhere on the window are transcribed into History.
export const FileDropOverlay: React.FC<FileDropOverlayProps> = ({
  onDropped,
}) => {
  const { t } = useTranslation();
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const unlisten = getCurrentWebview().onDragDropEvent(async (event) => {
      const { payload } = event;
      if (payload.type === "enter") {
        setDragging(payload.paths.length > 0);
      } else if (payload.type === "leave") {
        setDragging(false);
      } else if (payload.type === "drop") {
        setDragging(false);
        if (payload.paths.length === 0) return;
        // History shows each file while it's read.
        onDropped();
        await transcribeFiles(payload.paths);
      }
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, [onDropped]);

  if (!dragging) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-[2px] pointer-events-none">
      <div className="w-[480px] max-w-full rounded-[16px] bg-surface border border-dashed border-logo-primary p-8 flex flex-col items-center text-center gap-3 shadow-xl">
        <div className="w-10 h-10 rounded-[12px] bg-logo-primary/15 flex items-center justify-center text-logo-primary">
          <FileAudio className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] font-semibold leading-[22px] tracking-[-0.2px] text-text">
            {t("settings.history.dropTitle")}
          </h2>
          <p className="text-[12px] leading-[17px] text-ink-2">
            {t("settings.history.dropDescription")}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {SUPPORTED_FORMATS.map((ext) => (
            <span
              key={ext}
              className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-surface-high border border-line text-ink-2"
            >
              {ext}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
