import type { SidebarSection } from "@/components/Sidebar";

export type TourSectionId =
  | "models"
  | "advanced"
  | "postprocessing"
  | "general";

export type TourDemoKind = "model-tradeoff" | "post-process-sandbox";

export interface TourStep {
  id: string;
  section: TourSectionId;
  targetSection: SidebarSection;
  targetId: string;
  title: string;
  featureName: string;
  whatItDoes: string;
  whyItMatters: string;
  whenToUse: string;
  recommended: string;
  impact: string;
  toggleEffect: string;
  demoKind?: TourDemoKind;
  requiresExperimental?: boolean;
}

export interface TourSectionMeta {
  id: TourSectionId;
  label: string;
  guideTitle: string;
  summary: string;
  targetSection: SidebarSection;
}

export const TOUR_SECTIONS: TourSectionMeta[] = [
  {
    id: "models",
    label: "Model",
    guideTitle: "Model Settings Guide",
    summary:
      "Choose, download, benchmark, and manage offline AI speech recognition models.",
    targetSection: "models",
  },
  {
    id: "advanced",
    label: "Advanced",
    guideTitle: "Advanced Settings Guide",
    summary:
      "Tune startup behavior, overlays, clipboard paste methods, VAD, memory unload, and GPU acceleration.",
    targetSection: "advanced",
  },
  {
    id: "postprocessing",
    label: "Post Process",
    guideTitle: "Post Process Guide",
    summary:
      "Transform raw transcripts with offline cleanup, custom vocabulary, and hybrid AI grammar correction.",
    targetSection: "postprocessing",
  },
  {
    id: "general",
    label: "General",
    guideTitle: "General Settings Guide",
    summary:
      "Customize global dictation shortcuts, activation modes, languages, sound devices, theme, and updates.",
    targetSection: "general",
  },
];

export const TOUR_STEPS: TourStep[] = [
  // --- SECTION 1: MODEL SETTINGS ---
  {
    id: "models-overview",
    section: "models",
    targetSection: "models",
    targetId: "models-overview",
    title: "Search, Filter & Model Grading",
    featureName: "Model Catalog Filters & Grading Legend",
    whatItDoes:
      "Filters offline speech models by name, real-time Live Preview streaming support, or English translation support, while grading accuracy for your spoken languages and speed on CPU or GPU.",
    whyItMatters:
      "Lets you compare speed vs. accuracy before downloading hundreds of megabytes.",
    whenToUse:
      "Use Live Preview filter if you want the Live overlay style, or Translates if you speak another language and want English output.",
    recommended:
      "Keep filters off first and review models listed under 'For your languages'.",
    impact:
      "No runtime overhead; only filters and grades models matched to your preferred languages.",
    toggleEffect:
      "Clicking 'Change languages' jumps to General so model accuracy stars update for your languages.",
  },
  {
    id: "models-local",
    section: "models",
    targetSection: "models",
    targetId: "models-local",
    title: "Downloaded Models & Local Rescan",
    featureName: "On This Computer + Rescan",
    whatItDoes:
      "Shows models already saved on your PC (with active selection checkmark and safe delete) and rescans Sayro's models folder plus the shared Hugging Face cache.",
    whyItMatters:
      "Lets you switch instantly between local models without re-downloading or manually manage disk space.",
    whenToUse:
      "Click a downloaded model to activate it immediately, or click Rescan if you copied model files into your cache manually.",
    recommended:
      "Keep one fast daily model active (Parakeet V3) and remove unused large models to free storage.",
    impact:
      "Only the active model loads into RAM/VRAM when transcribing; stored inactive models take disk space only.",
    toggleEffect:
      "Deleting the active model frees disk space immediately; Sayro won't transcribe until another model is selected.",
  },
  {
    id: "models-catalog",
    section: "models",
    targetSection: "models",
    targetId: "models-catalog",
    title: "Downloading & Choosing the Right Model",
    featureName: "Model Catalog (Parakeet, Whisper, Canary, Moonshine, Cohere)",
    whatItDoes:
      "Downloads verified offline models directly via Sayro's download manager with live percentage/size progress, resume-safe partials, cancel support, and automatic activation.",
    whyItMatters:
      "Different engines balance latency, accuracy, multilingual coverage, and memory usage on Windows Vulkan GPU or CPU.",
    whenToUse:
      "Start with Parakeet V3 for fast multilingual dictation, or try Whisper Large / Turbo for 99-language or noisy-audio accuracy.",
    recommended:
      "Parakeet V3 (fast, compact, punctuation-ready). Avoid auto-downloading extra models until you need them.",
    impact:
      "Larger models need more disk, RAM/VRAM, and load time; smaller models feel instant.",
    toggleEffect:
      "Clicking 'Download and use' starts a real background download and activates the model automatically once verified.",
    demoKind: "model-tradeoff",
  },

  // --- SECTION 2: ADVANCED SETTINGS ---
  {
    id: "advanced-app-lifecycle",
    section: "advanced",
    targetSection: "advanced",
    targetId: "advanced-app-lifecycle",
    title: "Startup, Tray & Memory Lifecycle",
    featureName: "Start Hidden, Launch on Startup, Show Tray Icon & Unload Model",
    whatItDoes:
      "Controls whether Sayro launches silently on Windows sign-in, stays in the system tray when closed, and automatically unloads the model from RAM/VRAM after inactivity.",
    whyItMatters:
      "Keeps Sayro ready anytime via your shortcut without cluttering the taskbar or holding GPU memory all day.",
    whenToUse:
      "Enable Launch on Startup + Show Tray Icon for daily background dictation; lower Unload Model to 2 minutes on low-RAM PCs.",
    recommended:
      "Launch on Startup: On, Show Tray Icon: On, Unload Model: After 5 minutes.",
    impact:
      "'Never' unload keeps dictation instant in memory; shorter timeouts save RAM/VRAM at the cost of a brief reload on next dictation.",
    toggleEffect:
      "Turning off Show Tray Icon makes closing the Sayro window exit the app completely instead of minimizing to tray.",
  },
  {
    id: "advanced-overlay",
    section: "advanced",
    targetSection: "advanced",
    targetId: "advanced-overlay",
    title: "Floating Dictation Pill & Position",
    featureName: "Overlay Style (None / Minimal / Live) & Position (Bottom / Top)",
    whatItDoes:
      "Displays an always-on-top recording indicator showing active listening waveforms, polishing/transcribing state, or real-time words as you speak (Live mode).",
    whyItMatters:
      "Gives instant visual confirmation that your mic is recording without stealing focus from your active app.",
    whenToUse:
      "Use Minimal for a compact floating pill; switch to Live if using a streaming-capable model like Parakeet.",
    recommended: "Overlay: Minimal, Overlay Position: Bottom.",
    impact:
      "Live mode streams preview frames continuously while speaking; None hides the overlay completely for zero distraction.",
    toggleEffect:
      "Try switching Minimal, Live, or Top/Bottom here to see the setting saved immediately.",
  },
  {
    id: "advanced-output",
    section: "advanced",
    targetSection: "advanced",
    targetId: "advanced-output",
    title: "Text Insertion & Clipboard Behavior",
    featureName: "Paste Method, Clipboard Handling & Auto Submit",
    whatItDoes:
      "Chooses how recognized text enters your active app (Ctrl+V, Ctrl+Shift+V, Shift+Insert, direct keystrokes, or clipboard/history only), whether to restore your clipboard afterward, and whether to press Enter automatically.",
    whyItMatters:
      "Different Windows apps (editors, terminals, remote desktops) handle paste shortcuts differently.",
    whenToUse:
      "Use Ctrl+Shift+V for terminals that ignore Ctrl+V, or Copy to Clipboard if you want to paste manually later.",
    recommended:
      "Paste Method: Clipboard (Ctrl+V), Clipboard Handling: Don't Modify Clipboard, Auto Submit: Off.",
    impact:
      "Direct typing avoids touching the clipboard but types slower on long paragraphs; Auto Submit sends messages immediately after pasting.",
    toggleEffect:
      "Enabling Auto Submit will automatically trigger Enter or Ctrl/Super+Enter right after dictation completes.",
  },
  {
    id: "advanced-transcription",
    section: "advanced",
    targetSection: "advanced",
    targetId: "advanced-transcription",
    title: "Speech Filtering, Long Audio & History",
    featureName:
      "Voice Activity Detection (VAD), Long Audio Chunking, Append Space & History Retention",
    whatItDoes:
      "Filters out silence before sending audio to the model (VAD), splits long recordings cleanly at pauses (Long Audio Chunking), optionally appends a trailing space, and caps local SQLite history & WAV retention.",
    whyItMatters:
      "VAD prevents silent background noise from generating phantom words, and chunking keeps long multi-minute notes fast.",
    whenToUse:
      "Turn VAD off only if a quiet mic gets clipped; turn Append Trailing Space on for sentence-by-sentence continuous dictation.",
    recommended:
      "Voice Activity Detection: On, Long Audio Chunking: On, Append Trailing Space: Off, History Limit: 25.",
    impact:
      "Disabling VAD sends raw silence to the model, increasing CPU/GPU work and potential hallucinations.",
    toggleEffect:
      "Changing History Limit or Auto-Delete Recordings adjusts how much local disk history Sayro keeps.",
  },
  {
    id: "advanced-experimental",
    section: "advanced",
    targetSection: "advanced",
    targetId: "advanced-experimental",
    title: "Hardware Acceleration & Experimental Options",
    featureName:
      "Experimental Features (Hardware Acceleration, Keep Mic Open, VAD Backend, Limit Auto Languages, Shortcut Backend)",
    whatItDoes:
      "Unlocks GPU/CPU acceleration controls (Auto Vulkan GPU with CPU fallback), 30s Keep Mic Open for rapid back-to-back dictations, Earshot VAD backend, restricted Auto language detection, and keyboard hook backends.",
    whyItMatters:
      "Lets power users tune Vulkan GPU device selection or troubleshoot specific headset/keyboard setups.",
    whenToUse:
      "Only adjust if you want to force CPU-only execution, pick a discrete GPU, or reduce pause between back-to-back dictations.",
    recommended:
      "Keep Hardware Acceleration on Auto and Experimental Features off unless tuning hardware.",
    impact:
      "Keep Mic Open reduces latency between back-to-back recordings, though Bluetooth headsets may stay in lower-quality call audio while active.",
    toggleEffect:
      "Toggling Experimental Features reveals or hides these controls safely without resetting their saved values.",
    requiresExperimental: true,
  },

  // --- SECTION 3: POST PROCESS SETTINGS ---
  {
    id: "post-cleanup",
    section: "postprocessing",
    targetSection: "postprocessing",
    targetId: "post-cleanup",
    title: "Offline Cleanup & Formatting Rules",
    featureName:
      "Remove Filler Words, Smart List Formatting & Voice Punctuation",
    whatItDoes:
      "Runs deterministic, zero-latency offline text cleanup on every transcript: strips hesitations ('umm', 'uh', 'hmm'), converts spoken list cues into bullets/numbers, and turns spoken punctuation ('comma', 'question mark', 'new line') into symbols.",
    whyItMatters:
      "Produces clean, readable writing instantly with zero internet connection or API cost.",
    whenToUse:
      "Keep Remove Filler Words and Voice Punctuation on for everyday writing; add Developer Mode (in Advanced) when dictating code.",
    recommended:
      "Remove Filler Words: On, Smart List Formatting: On, Voice Punctuation: On.",
    impact:
      "Instant offline execution (<1 ms) with zero network latency or extra memory usage.",
    toggleEffect:
      "Disabling any rule immediately stops that transformation on subsequent dictations.",
    demoKind: "post-process-sandbox",
  },
  {
    id: "post-custom-words",
    section: "postprocessing",
    targetSection: "postprocessing",
    targetId: "post-custom-words",
    title: "Custom Vocabulary & Fuzzy Word Correction",
    featureName: "Custom Words",
    whatItDoes:
      "Stores custom names, product titles, and domain jargon (A–Z and numbers) so Sayro biases or fuzzy-corrects close misspellings into your exact spelling.",
    whyItMatters:
      "Speech models frequently misspell brand names, colleague names, or niche acronyms.",
    whenToUse:
      "Add terms like your name, company name, or tech stack (e.g., Sayro, Tauri, Vulkan).",
    recommended:
      "Add 5–20 words you dictate often that models tend to misspell.",
    impact:
      "Applied locally offline after transcription with negligible CPU cost.",
    toggleEffect:
      "Adding or removing a chip updates your active vocabulary list immediately.",
  },
  {
    id: "post-ai",
    section: "postprocessing",
    targetSection: "postprocessing",
    targetId: "post-ai",
    title: "Hybrid AI Post-Processing (Online + Offline Fallback)",
    featureName:
      "AI Post Processing, Provider, API Key + Test, Model & Prompts",
    whatItDoes:
      "Optionally refines grammar, spelling, numbers, and punctuation using your own API key (Groq, OpenAI, Anthropic, OpenRouter, Cerebras, or Custom) right after local speech recognition — and automatically falls back to your offline transcript if disconnected.",
    whyItMatters:
      "Gives you polished prose with one dictation shortcut while preserving Sayro's offline reliability.",
    whenToUse:
      "Enable if you dictate emails, reports, or long prose and want automatic grammar & tense cleanup.",
    recommended:
      "Enable AI Post Processing with Groq + 'Improve Transcriptions' prompt, and click Test to confirm connection.",
    impact:
      "Adds ~0.3–1s when online; if offline or unreachable, pastes the cleaned offline transcript automatically.",
    toggleEffect:
      "Turning AI Post Processing off keeps 100% offline local cleanup with zero external network calls.",
  },

  // --- SECTION 4: GENERAL & ABOUT SETTINGS ---
  {
    id: "general-shortcuts",
    section: "general",
    targetSection: "general",
    targetId: "general-shortcuts",
    title: "Main Dictation & Cancel Shortcuts",
    featureName: "Transcribe Shortcut (+ Presets) & Cancel Shortcut",
    whatItDoes:
      "Sets the global Windows hotkey that starts/stops dictation (Ctrl+Space default) with one-click presets (Ctrl+Space, Alt+Space, Ctrl+Shift+Space, F9) or custom key capture, plus Escape to cancel active recording.",
    whyItMatters:
      "Works across every Windows app — browsers, editors, Slack, Word, and terminals — without switching windows.",
    whenToUse:
      "Pick a preset or record any custom key combo if Ctrl+Space conflicts with another app like your IDE.",
    recommended:
      "Transcribe Shortcut: Ctrl + Space (or Alt + Space / F9), Cancel Shortcut: Escape.",
    impact:
      "Conflicts with another app's global shortcut are caught immediately with automatic rollback.",
    toggleEffect:
      "Clicking any preset chip or recording a new key updates the global hotkey right away.",
  },
  {
    id: "general-activation",
    section: "general",
    targetSection: "general",
    targetId: "general-activation",
    title: "Shortcut Behavior (Auto / Hold / Toggle)",
    featureName: "Shortcut Behavior",
    whatItDoes:
      "Controls how your hotkey behaves: Auto lets you hold for quick phrases OR tap once to lock hands-free; Hold records strictly while held; Toggle starts on one tap and stops on the next.",
    whyItMatters:
      "Adapts Sayro to quick 2-second commands and multi-minute hands-free paragraphs.",
    whenToUse:
      "Keep Auto for both styles, or choose Toggle if holding keys strains your fingers.",
    recommended: "Auto (Hold to record or tap to toggle).",
    impact: "Zero performance difference; changes key-release handling only.",
    toggleEffect:
      "Switching to Hold disables tap-to-lock recording; switching to Toggle ignores key-up until pressed again.",
  },
  {
    id: "general-languages",
    section: "general",
    targetSection: "general",
    targetId: "general-languages",
    title: "Preferred Languages & Model Language Options",
    featureName: "Preferred Languages & Active Model Settings",
    whatItDoes:
      "Records the languages you speak so the Models page grades and recommends compatible models, and exposes per-model language locking or Translate to English when supported by the active model.",
    whyItMatters:
      "Pinning a specific spoken language often improves recognition accuracy and speed over Auto.",
    whenToUse:
      "Add every language you dictate in; lock a single language if Auto misdetects short phrases.",
    recommended:
      "Add your primary language(s); keep model language on Auto unless mixing languages causes mistakes.",
    impact:
      "Re-ranks model recommendations immediately and configures the active recognizer.",
    toggleEffect:
      "Adding Chinese languages also reveals the Chinese Script preference (Simplified / Traditional).",
  },
  {
    id: "general-sound",
    section: "general",
    targetSection: "general",
    targetId: "general-sound",
    title: "Microphone, Mute & Audio Chimes",
    featureName:
      "Microphone, Mute While Recording, Audio Feedback, Output Device & Volume",
    whatItDoes:
      "Selects your input mic (and channel on multi-input interfaces), optionally mutes background music/videos during dictation, and plays soft Flow start/stop chimes through your chosen speaker at your preferred volume.",
    whyItMatters:
      "Muting background audio prevents speakers from bleeding into your mic, and chimes confirm recording without looking at the screen.",
    whenToUse:
      "Select a dedicated headset or desk mic over built-in laptop mics whenever available.",
    recommended:
      "Microphone: Default/Headset Mic, Mute While Recording: Optional, Audio Feedback: On.",
    impact:
      "Disabling Audio Feedback turns off Output Device and Volume controls cleanly.",
    toggleEffect:
      "Toggling Audio Feedback immediately enables or disables start/stop chime playback.",
  },
  {
    id: "about-preferences",
    section: "general",
    targetSection: "about",
    targetId: "about-preferences",
    title: "Appearance, Language, Updates & Storage",
    featureName:
      "Theme, Application Language, Check for Updates, Show What's New & Local Directories",
    whatItDoes:
      "Lets you switch Light/Dark/System themes, change Sayro's interface language across 29 locales, check/install signed GitHub updates, toggle release-note popups, and open your local App Data or Logs folders.",
    whyItMatters:
      "Centralizes appearance, troubleshooting logs, offline storage inspection, and one-click updates.",
    whenToUse:
      "Click Check for updates to install new releases immediately, or open App Data / Log Directory when inspecting models or troubleshooting.",
    recommended:
      "Theme: Dark or System, Show What's New: On, automatic update checks enabled.",
    impact:
      "Theme and UI language switch live without restarting Sayro.",
    toggleEffect:
      "Also note the quick Light/Dark Theme toggle button at the bottom of the sidebar anytime.",
  },
];

export const getStepsForSectionFilter = (
  filter: "all" | TourSectionId,
): TourStep[] =>
  filter === "all"
    ? TOUR_STEPS
    : TOUR_STEPS.filter((step) => step.section === filter);
