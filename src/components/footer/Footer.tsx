import React, { useState, useEffect } from "react";
import { getVersion } from "@tauri-apps/api/app";

import ModelSelector from "../model-selector";
import UpdateChecker from "../update-checker";
import NoticeChip from "./NoticeChip";
import TranscriptionStatus from "./TranscriptionStatus";

interface FooterProps {
  onShowHistory: () => void;
}

const Footer: React.FC<FooterProps> = ({ onShowHistory }) => {
  const [version, setVersion] = useState("1.0.4");

  useEffect(() => {
    const fetchVersion = async () => {
      try {
        const appVersion = await getVersion();
        setVersion(appVersion);
      } catch (error) {
        console.error("Failed to get app version:", error);
        setVersion("1.0.4");
      }
    };

    fetchVersion();
  }, []);

  return (
    <footer className="w-full bg-surface-low border-t border-line px-3 sm:px-5 py-2.5">
      <div className="flex flex-wrap justify-between items-center gap-x-3 gap-y-1.5 text-xs text-ink-2 min-w-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <ModelSelector />
          <TranscriptionStatus onShowHistory={onShowHistory} />
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Update Status */}
          <div className="flex items-center gap-1.5 text-ink-3">
            <UpdateChecker />
            <span className="opacity-50">•</span>
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <span className="tabular-nums font-medium">v{version}</span>
          </div>
          <NoticeChip />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
