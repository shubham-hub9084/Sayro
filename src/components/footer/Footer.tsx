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
  const [version, setVersion] = useState("0.10.8");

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
  }, []);

  return (
    <footer className="w-full bg-surface-low border-t border-line px-5 py-2.5">
      <div className="flex justify-between items-center text-xs text-ink-2">
        <div className="flex items-center gap-4">
          <ModelSelector />
          <TranscriptionStatus onShowHistory={onShowHistory} />
        </div>

        <div className="flex items-center gap-3">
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
