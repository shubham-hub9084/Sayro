import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getVersion } from "@tauri-apps/api/app";
import {
  BookOpen,
  Cog,
  FlaskConical,
  History,
  Info,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Cpu,
} from "lucide-react";
import { applyTheme } from "@/lib/utils/theme";
import { useSettings } from "../hooks/useSettings";
import { GeneralSettings } from "./settings/general/GeneralSettings";

const HistorySettings = React.lazy(() =>
  import("./settings/history/HistorySettings").then((m) => ({
    default: m.HistorySettings,
  })),
);
const ModelsSettings = React.lazy(() =>
  import("./settings/models/ModelsSettings").then((m) => ({
    default: m.ModelsSettings,
  })),
);
const AdvancedSettings = React.lazy(() =>
  import("./settings/advanced/AdvancedSettings").then((m) => ({
    default: m.AdvancedSettings,
  })),
);
const PostProcessingSettings = React.lazy(() =>
  import("./settings/post-processing/PostProcessingSettings").then((m) => ({
    default: m.PostProcessingSettings,
  })),
);
const AboutSettings = React.lazy(() =>
  import("./settings/about/AboutSettings").then((m) => ({
    default: m.AboutSettings,
  })),
);
const HelpTutorialsSettings = React.lazy(() =>
  import("./settings/help/HelpTutorialsSettings").then((m) => ({
    default: m.HelpTutorialsSettings,
  })),
);

export type SidebarSection = keyof typeof SECTIONS_CONFIG;

interface IconProps {
  width?: number | string;
  height?: number | string;
  size?: number | string;
  className?: string;
  [key: string]: any;
}

interface SectionConfig {
  labelKey: string;
  icon: React.ComponentType<IconProps>;
  /** `null` when App renders the section itself (Debug, with its handlers). */
  component: React.ComponentType | null;
  enabled: (settings: any) => boolean;
}

export const SECTIONS_CONFIG = {
  general: {
    labelKey: "sidebar.general",
    icon: SlidersHorizontal,
    component: GeneralSettings,
    enabled: () => true,
  },
  history: {
    labelKey: "sidebar.history",
    icon: History,
    component: HistorySettings,
    enabled: () => true,
  },
  models: {
    labelKey: "sidebar.models",
    icon: Cpu,
    component: ModelsSettings,
    enabled: () => true,
  },
  advanced: {
    labelKey: "sidebar.advanced",
    icon: Cog,
    component: AdvancedSettings,
    enabled: () => true,
  },
  postprocessing: {
    labelKey: "sidebar.postProcessing",
    icon: Sparkles,
    component: PostProcessingSettings,
    enabled: () => true,
  },
  debug: {
    labelKey: "sidebar.debug",
    icon: FlaskConical,
    component: null,
    enabled: (settings) => settings?.debug_mode ?? false,
  },
  tutorials: {
    labelKey: "sidebar.tutorials",
    icon: BookOpen,
    component: HelpTutorialsSettings,
    enabled: () => true,
  },
  about: {
    labelKey: "sidebar.about",
    icon: Info,
    component: AboutSettings,
    enabled: () => true,
  },
} as const satisfies Record<string, SectionConfig>;

interface SidebarProps {
  activeSection: SidebarSection;
  onSectionChange: (section: SidebarSection) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const { t } = useTranslation();
  const { settings, updateSetting } = useSettings();
  const [version, setVersion] = useState("1.0.0");
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false,
  );

  useEffect(() => {
    getVersion()
      .then(setVersion)
      .catch((err) => {
        console.warn("Failed to get app version:", err);
      });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const currentTheme = settings?.theme ?? "system";
  const isDark =
    currentTheme === "dark" || (currentTheme === "system" && systemDark);

  const toggleTheme = () => {
    const nextTheme = isDark ? "light" : "dark";
    applyTheme(nextTheme);
    updateSetting("theme", nextTheme);
  };

  const availableSections = Object.entries(SECTIONS_CONFIG)
    .filter(([_, config]) => config.enabled(settings))
    .map(([id, config]) => ({ id: id as SidebarSection, ...config }));

  return (
    <aside className="flex flex-col w-[196px] shrink-0 h-full bg-surface-low border-e border-line px-2.5 py-4 select-none">
      <div className="px-2 pb-3.5 mb-2.5 border-b border-line flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/icons/sayro/sayro-24.png"
            alt="Sayro"
            className="w-6 h-6 rounded-[6px] object-cover shrink-0"
          />
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="text-[14px] font-semibold tracking-[-0.1px] text-text">
            Sayro
          </span>
        </div>
        <span className="text-[11px] font-medium text-ink-3 tabular-nums">
          {version}
        </span>
      </div>
      <nav className="flex flex-col w-full gap-1 flex-1 overflow-y-auto">
        {availableSections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              className={`group flex gap-2.5 items-center h-9 px-2.5 w-full rounded-[10px] text-start cursor-pointer transition-colors duration-150 border focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60 ${
                isActive
                  ? "bg-surface-high border-line text-text font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  : "border-transparent text-ink-2 hover:text-text hover:bg-surface"
              }`}
            >
              <Icon
                width={16}
                height={16}
                size={16}
                strokeWidth={1.75}
                className={`shrink-0 transition-colors duration-150 ${
                  isActive
                    ? "text-logo-primary"
                    : "text-ink-3 group-hover:text-text"
                }`}
              />
              <span
                className="text-[13px] leading-[18px] truncate"
                title={t(section.labelKey)}
              >
                {t(section.labelKey)}
              </span>
            </button>
          );
        })}
      </nav>
      <div className="pt-2 mt-2 border-t border-line">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full h-9 flex items-center justify-between px-2.5 rounded-[10px] border border-transparent text-ink-2 hover:bg-surface hover:text-text transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary/60"
        >
          <span className="text-[13px] leading-[18px] font-normal">
            {isDark
              ? t("sidebar.lightTheme", { defaultValue: "Light Theme" })
              : t("sidebar.darkTheme", { defaultValue: "Dark Theme" })}
          </span>
          {isDark ? (
            <Sun className="w-4 h-4 shrink-0 text-ink-3" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 shrink-0 text-ink-3" aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
};
