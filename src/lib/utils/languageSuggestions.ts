import { languageIdentity } from "@/lib/models/sayroCatalog";
import type { ChineseScript } from "@/bindings";
import { LANGUAGES } from "@/lib/constants/languages";

declare global {
  interface Window {
    /** Injected before scripts run (`system_languages.rs`); absent in a browser. */
    __SAYRO_SYSTEM_LANGUAGES__?: {
      languages: string[];
      chinese_script: ChineseScript | null;
    };
  }
}

const system = () => window.__SAYRO_SYSTEM_LANGUAGES__;
const locale = () => navigator.language || "en-US";

export const isChinese = (code: string) => code === "zh" || code === "yue";

/** Likely spoken languages supported by Sayro (English/Hindi), falling back to English. */
export const suggestedLanguages = (): string[] => {
  const allowed = new Set(LANGUAGES.map((l) => l.code));
  const guessed = system()?.languages;
  if (guessed?.length) {
    const filtered = [
      ...new Set(
        guessed.map(languageIdentity).filter((code) => allowed.has(code)),
      ),
    ];
    if (filtered.length) return filtered;
  }
  const code = languageIdentity(locale().split("_")[0]);
  return code !== "en" && allowed.has(code) ? [code, "en"] : ["en"];
};

/** The Chinese characters Sayro writes. */
export type ChineseScriptChoice = "zh-Hans" | "zh-Hant" | "zh-HK";

export const CHINESE_SCRIPTS: {
  id: ChineseScriptChoice;
  /** The script's own name, not translated. */
  native: string;
  /** For the lang attribute, so the glyphs render in the right style. */
  lang: string;
}[] = [
  { id: "zh-Hans", native: "简体", lang: "zh-CN" },
  { id: "zh-Hant", native: "繁體", lang: "zh-TW" },
  { id: "zh-HK", native: "繁體", lang: "zh-HK" },
];

const SCRIPT_CHOICE: Partial<Record<ChineseScript, ChineseScriptChoice>> = {
  simplified: "zh-Hans",
  traditional_tw: "zh-Hant",
  traditional_hk: "zh-HK",
};

/** Chinese script from the OS's languages, else the browser locale, else Simplified. */
export const suggestedScript = (): ChineseScriptChoice => {
  const script = system()?.chinese_script;
  const guessed = script ? SCRIPT_CHOICE[script] : undefined;
  if (guessed) return guessed;
  const l = locale().toLowerCase();
  if (/hk|mo/.test(l)) return "zh-HK";
  if (/tw|hant/.test(l)) return "zh-Hant";
  return "zh-Hans";
};
