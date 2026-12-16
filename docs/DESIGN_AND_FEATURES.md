# Sayro — Design System, UI Architecture & Feature Guide

**Sayro** is an offline-first, AI-powered voice-to-text desktop application for Windows (built with Tauri, React, TypeScript, Tailwind CSS, and Rust).  
Its interface is designed around **minimalism, clarity, and speed**, drawing visual inspiration from **Wispr Flow**, **Linear**, **Raycast**, and native desktop utilities.

---

## 1. Design Philosophy & Visual Identity

Sayro is intentionally designed to look and feel like a focused commercial desktop utility rather than a crowded dashboard:

- **Calm, low-glare surfaces:** Deep charcoal backgrounds in dark mode (`#0b0c0f` / `#13151a`) and soft neutral gray-white in light mode (`#f6f7f9` / `#ffffff`).
- **Hairline structure over heavy shadows:** Cards and grouped settings rows are separated by crisp 1px borders (`--color-line`) and subtle dividers instead of loud drop shadows or neon gradients.
- **Restrained accent usage:** Indigo/violet (`#4f46e5` in light mode, `#8b7cf6` in dark mode) is reserved for active navigation icons, primary actions, toggles, and focus rings.
- **Consistent iconography:** All UI icons use **Lucide** (`16px`, `1.75` stroke width in the sidebar) paired with custom **Sayro** brand assets (`SayroTextLogo`, `SayroMascot`, `SayroHand`, and tray icons).
- **Accessibility & motion discipline:** Every animation uses fast cubic-bezier curves (`cubic-bezier(0.22, 1, 0.36, 1)`) and respects `prefers-reduced-motion: reduce` globally.

---

## 2. Color System & Design Tokens

All colors are defined as semantic CSS variables in `src/styles/theme.css` and exposed as Tailwind utilities in `src/App.css`:

| Token | Light Mode | Dark Mode | Purpose |
| :--- | :--- | :--- | :--- |
| `--color-background` | `#f6f7f9` | `#0b0c0f` | Main content canvas |
| `--color-surface` | `#ffffff` | `#13151a` | Sidebar, footer, and grouped setting cards |
| `--color-text` | `#0f1117` | `#f2f4f8` | Primary headings and body text |
| `--color-logo-primary` | `#4f46e5` | `#8b7cf6` | Primary brand accent, active icons, focus rings |
| `--color-moss` | `#059669` | `#34d399` | Success states & ready indicators |
| `--color-warning` | `#d97706` | `#fbbf24` | Warnings & attention badges |
| `--color-error` | `#dc2626` | `#f87171` | Errors & destructive actions |
| `--color-ink-2` / `ink-3` | Muted grays | Muted grays | Secondary descriptions, uppercase section labels, metadata |
| `--color-line` | Hairline border | Hairline border | Card borders, sidebar divider, row separators |

### Floating Pill Palette (`src/overlay/RecordingOverlay.css`)
Unlike the main window (which follows Light/Dark/System themes), the **Floating Dictation Pill** is always rendered in a **Wispr Flow–inspired obsidian black** (`#0a0a0c`) so it stays legible over any light or dark desktop app without underlying text bleeding through:
- **Surface:** `#0a0a0c` (solid obsidian)
- **Border & inner highlight:** `1px solid rgba(255, 255, 255, 0.14)` + `inset 0 1px 0 rgba(255, 255, 255, 0.08)`
- **Waveform bars:** Vertical gradient `#ffffff` → `#d4d4d8`
- **Shadow:** `0 12px 32px -8px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.42)`

---

## 3. Typography, Spacing & Component Geometry

### Typography (`src/App.css`)
- **UI Font:** `"Inter", system-ui, -apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, "Noto Sans", sans-serif`
- **Display Font:** `"Inter", ui-rounded, "SF Pro Display", system-ui, "Segoe UI Variable Display", sans-serif`
- **CJK Subset Font:** Bundled `cjk-subset.woff2` (`Handy CJK Subset` font-face) for crisp CJK semibold rendering on Windows.
- **Base Root Scale:** `14.5px` font size, `22px` line height, `optimizeLegibility`, antialiased smoothing.
- **Type Hierarchy:**
  - Screen Titles: `26px` (`--text-title`)
  - Row Titles: `17px` (`--text-row`) / Setting Labels: `13.5px`
  - Model Names & Body: `15px` (`--text-body` / `--text-name`)
  - Secondary Text / Sidebar Items / Buttons: `13px` (`--text-small`)
  - Group Section Headers: `11px` uppercase (`tracking-[0.06em]`)
  - Tags & Grade Chips: `11px` (`--text-tag`)

### Radii & Layout Spacing
- **Main Window Size:** Minimum and default **`720 × 600`** logical pixels (`MAIN_WINDOW_SIZE` in `src-tauri/src/utils.rs`).
- **Content Width:** Centered `max-w-3xl` container with `24px` (`px-6 py-6`) padding and `20px`–`24px` vertical spacing between setting groups.
- **Corner Radii:**
  - Panels & selected cards: `16px` (`--radius-panel`)
  - Settings groups & cards: `12px` (`--radius-card` / `rounded-xl`)
  - Controls, buttons, inputs: `10px` (`--radius-control`)
  - Grade chips & badges: `6px` (`--radius-chip`)
  - Floating dictation pill: `24px` (`border-radius: 24px`)

---

## 4. Application Layout & Window Architecture

### A. Main Desktop Shell (`src/App.tsx`, `Sidebar.tsx`, `Footer.tsx`)
The main application uses a classic **3-zone desktop layout**:
1. **Left Sidebar (`196px` fixed width, `bg-surface`, `border-e border-line`):**
   - Top header with the **Sayro** logo (`SayroTextLogo`).
   - Scrollable vertical navigation list (`General`, `History`, `Models`, `Advanced`, plus `Post Processing` when enabled and `Debug` when toggled via `Ctrl+Shift+D`, and `About`).
   - Active item highlights with a soft `bg-wash` pill and accented icon (`text-logo-primary`).
2. **Main Content Area (`flex-1`, `bg-background`):**
   - Smooth fade-in (`animate-fade`) on section switch and automatic scroll-to-top.
   - Displays `SecureInputWarning` banner if a secure field blocks keystrokes.
   - `FileDropOverlay` appears full-window when dragging audio files onto the app.
3. **Fixed Bottom Status Footer (`bg-surface`, `border-t border-line`):**
   - **Left:** Active `ModelSelector` dropdown + `TranscriptionStatus` indicator (click jumps to History).
   - **Right:** `UpdateChecker` (checks GitHub Releases `latest.json`), version label (`v0.10.4`), and `NoticeChip` for system alerts.

### B. Floating Dictation Overlay (`src/overlay/RecordingOverlay.tsx` & `src-tauri/src/overlay.rs`)
The floating pill is a separate transparent, always-on-top, non-focus-stealing window:
- **Placement:** Anchored centered at the **bottom** (default) or **top** of the screen.
- **Sizes:**
  - **Compact Pill:** `172px` resting (`--ov-rest-w`) → `216px` working (`--ov-work-w`), `40px` height (hosted in a `266 × 50` logical window).
  - **Live Streaming Panel:** Expands smoothly up to `392px` wide (`--ov-open-w`) with a `64px` max-height scrolling live-transcript cap (hosted in a `400 × 120` logical window).
- **Visual States:**
  - `recording`: Displays **9 reactive vertical waveform bars** driven by real-time 16-bucket FFT microphone levels.
  - `streaming`: Shows live committed + tentative words as you speak, auto-scrolling to the newest line with a subtle top edge fade when overflowing.
  - `transcribing` / `processing`: Smooth morph to working width with spinner & status text.
  - `notice` / `live_notice`: Inline status pill with icon badge and auto-fade exit (`300ms`).
- **Motion:** Spring pop-in (`scard-pop`, `420ms`) and smooth width/radius morph (`380ms`).

---

## 5. Screen-by-Screen UI Overview

1. **First-Run Onboarding (`src/components/onboarding/`):**
   - Guided multi-step setup: **Welcome** → **Permissions** → **Model Selection** → **Interactive Demo** (drawn desktop + floating pill preview) → **Try It** (live dictation sandbox).
   - Includes a animated **SayroMascot** wave/high-five micro-interaction (`--animate-wave`, `--animate-slap`).
2. **General (`GeneralSettings.tsx`):**
   - **General:** Transcribe Shortcut, Shortcut Behavior (`Hold` / `Toggle`), Cancel Shortcut.
   - **Languages:** Preferred Spoken Languages + Chinese Script selector (shown automatically when Chinese is selected).
   - **Active Model Card:** Quick summary & jump to Models.
   - **Sound:** Microphone, Input Channel, Mute While Recording, Audio Feedback toggle (enabled by default at 60% volume), Output Device, Volume Slider.
3. **History (`HistorySettings.tsx`):**
   - Upload or drag-and-drop audio files directly for transcription.
   - Clean list of past transcriptions with timestamps, built-in **AudioPlayer**, **Copy**, **Star/Favorite**, **Retry transcription**, **Open recordings folder**, and **Delete**.
4. **Models (`ModelsSettings.tsx`):**
   - Searchable, filterable model table with **Speed** (`SpeedBars`) and **Accuracy** (`GradeChip`) ratings, download progress, active model indicator, retired-model migration, and local folder rescan button.
5. **Advanced (`AdvancedSettings.tsx`):**
   - Grouped into **App** (Start Hidden, Launch at Login, Tray Icon, Overlay Position/Style, Model Unload Timeout, Experimental Mode), **Output** (Paste Method, Typing Tool, Clipboard Handling, Auto-Submit), **Transcription** (VAD, Long-Form Chunking, Filler Word Removal, Smart List Formatting, Developer Mode, Voice Punctuation, Custom Words, Trailing Space), **History** (Entry Limit, Audio Retention Period), and **Experimental** (LLM Post-Processing, Keyboard Implementation, Language Detection, Hardware Acceleration, Lazy Stream Close, AirPods Mode, VAD Backend).
6. **Post Processing (`PostProcessingSettings.tsx`):**
   - Shown in the sidebar when enabled; configures custom LLM providers/prompts for post-processing transcripts.
7. **About (`AboutSettings.tsx`):**
   - App UI Language selector (29 languages), Theme (`System` / `Light` / `Dark`), Version (`v0.10.4`), What's New on Update toggle, and quick-open links to App Data and Log directories.

---

## 6. Complete Implemented Features

### Core Speech-to-Text & Performance
- **100% Local / Offline Transcription:** Runs speech recognition locally on your machine with support for **Parakeet TDT 0.6B v3 / Unified**, **Cohere Transcribe**, **Canary**, **Nemotron Streaming**, and **Whisper** GGUF models.
- **GPU & Hardware Acceleration:** Supports Vulkan GPU acceleration on Windows as well as CPU execution (`AccelerationSelector`).
- **Voice Activity Detection (VAD) & Long-Form Chunking:** Filters silence and chunks long recordings cleanly.
- **Audio File Transcription:** Drag-and-drop or browse audio files in History to transcribe pre-recorded audio.

### Smart Dictation & Wispr Flow–Style Intelligence
- **Filler Word / Disfluency Removal (`remove_filler_words`):** Automatically strips hesitation sounds and fillers (`hmm`, `umm`, `uh`, `ah`, `er`, repetitions) for clean prose.
- **Smart List Formatting (`format_smart_lists`):** Detects spoken bulleted and numbered lists and formats them cleanly.
- **Developer Mode:** Recognizes programming syntax, filenames, `camelCase`, `snake_case`, CLI commands, and technical vocabulary.
- **Voice Punctuation:** Converts spoken punctuation phrases (e.g., `parenthesis`, `dot`, `quotation mark`, `comma`, `question mark`, `colon`, `semicolon`, `slash`) into their corresponding symbols.
- **Personal Dictionary (`CustomWords`):** Fuzzy-matched custom vocabulary boosting for names, brands, and domain terms.
- **Optional LLM Post-Processing:** Custom API-based rewrite/formatting prompts when enabled.

### Desktop & Windows Integration
- **Global Hotkeys (`handy-keys` / Tauri):** Hold-to-talk or toggle recording from any application, plus configurable Cancel shortcut.
- **Smart Text Insertion:** Pastes directly into the active window with configurable clipboard restoration, trailing space, and auto-submit (Enter).
- **Audio Feedback Chimes:** Subtle start/stop feedback sounds with dedicated output device & volume control.
- **System Tray & Autostart:** Background tray icon with theme-aware status badges, launch-at-login, and start-hidden support.
- **Portable Mode:** Supports portable `Data/` folder detection alongside standard Windows installation.
- **In-App Auto-Updater:** Checks GitHub Releases (`latest.json`), verifies cryptographic `.sig` signatures, downloads the NSIS installer, and updates seamlessly.
- **29 UI Languages + RTL Support:** Full localization with automatic RTL layout handling and bundled CJK font weights.
