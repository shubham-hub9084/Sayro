# Changelog

All notable changes to **Sayro** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.4] - 2026-12-29

### Added
- **Overlay Pill Studio (`Settings → Advanced → Overlay`)**:
  - Interactive live preview stage with `Listening` / `Working` toggle, live animated voice bars, and one-click **Reset**.
  - **6 curated theme presets** (`Auto`, `Obsidian`, `Sayro Blue`, `Glass` frosted blur, `Pearl`, and `Ember`) that pair surface, ink, rim, and matching accent harmoniously.
  - Full live customization synced instantly via `overlay-prefs-changed`: **Pill Size** (`Compact` / `Standard` / `Wide`), **Corner Shape** (`Capsule` / `Squircle`), **Voice Visualizer** (`Bars` / `Dots` / `Wave` / `Pulse`), **Accent Color** (6 swatches), **Animation Feel** (`Snappy` / `Smooth` / `Gentle`), **Opacity** (`80%` / `90%` / `100%`), plus toggles for **Voice-Reactive Glow**, **Show Status Dot**, and **Show Cancel Button**.
- **New UI Components**: Added `src/components/ui/pill-island.tsx`, `src/components/ui/beui-switch.tsx`, `src/lib/utils.ts` (`cn()`), and `src/lib/utils/overlayPrefs.ts`.

### Changed
- **Liquid Gooey Floating Pill & Voice Sync**:
  - Upgraded the recording overlay with a two-body SVG liquid metaball split/merge animation (main pill + detached cancel circle), steady outer drop-shadow wrapper, and synced `480ms` native hide delay in `src-tauri/src/overlay.rs`.
  - Shortened the default pill length (`224px` → `185px` total with cancel circle) and removed the elapsed countdown/timer for a cleaner, centered silhouette.
  - Automatically syncs with Sayro's `system` / `light` / `dark` theme (both on show and live on `theme-changed`).
  - Upgraded waveform responsiveness to map all 16 speech FFT buckets across 9 center-weighted bars with noise gating and fast-attack / smooth-decay smoothing.
- **Weighted Spring Switches App-Wide**: Upgraded the shared `Switch.tsx` (all 24 switches) with `beui-switch` weighted spring physics (`stiffness: 800, damping: 80, mass: 4`), directional press stretch, and disabled shake feedback.

### Fixed
- **Switch Dot Alignment**: Replaced rem-based `w-10` (which rendered at `36.25px` under `:root { font-size: 14.5px }`) with pixel-exact `w-[40px] h-[22px] p-[2px]` dimensions so the `18px` thumb sits perfectly centered with a `2px` margin on all sides.
- **Version Fallbacks & Docs**: Updated fallback version strings in `Sidebar.tsx`, `Footer.tsx`, `AboutSettings.tsx`, and `README.md` to `1.0.4`.

---

## [1.0.3] - 2026-12-29

### Added
- **App Identifier Migration (`com.sayro.app`)**: Switched app identifier to `com.sayro.app` with automatic, non-destructive migration of settings, history, recordings, and downloaded models from `%APPDATA%\com.pais.handy` on first launch.
- **Uninstall Model Prompt**: Updated the Windows NSIS uninstaller to ask whether to keep downloaded AI speech models (recommended) or delete all models and app data.

### Changed
- **Performance Optimizations**:
  - Added an in-memory `AppSettings` cache (`RwLock`) and one-time corrupt-store check in `settings.rs` to eliminate repeated disk reads and JSON parsing on every hotkey/watcher/pipeline call.
  - Short-circuited the background idle watcher in `transcription.rs` when no model is loaded.
  - Lazy-loaded the 27 non-English i18n locales on demand (keeping English bundled eagerly), shrinking the shared chunk loaded by both the main window and floating overlay from **1,513.1 KB** to **258.5 KB (−83%)**.
  - Reused a single SQLite connection with WAL mode, `synchronous = NORMAL`, `busy_timeout = 5s`, and transactional batch deletes in `history.rs`.
  - Offloaded blocking SQLite/FS operations, `stop_recording()`, and `transcribe_recording()` onto `spawn_blocking` so Tokio async workers stay responsive.
- **Tour, Help & Docs Polish**: Refined visual previews in Tour/Welcome/Help settings, updated Settings page headers and locale strings (`da`, `hu`, `ko`, `sv`), and updated docs (`README.md`, `SECURITY.md`, `SUPPORT.md`) to reflect `com.sayro.app`.

### Fixed
- **Windows Reliable Paste & Startup Hardening**: Added `OpenClipboard` retry/backoff, a 2s `recv_timeout` on worker readiness, a combined 64 MB snapshot cap, and poison-safe mutex locking in `paste_tx/windows.rs`. Removed `.unwrap()` panics during tray icon creation in `lib.rs` and updated `User-Agent` in `llm_client.rs` to use `CARGO_PKG_VERSION`.
- **Model Download Completion & Windows Rename Retries**: Cleared `cancel_flags` before refreshing status/emitting `model-download-complete`, dropped the guard before emitting detector events, and treated Windows `ERROR_ALREADY_EXISTS` (183) as transient in `rename_with_retry`.

---

## [1.0.2] - 2026-12-29

### Added
- **Twitter (`@serafimcloud`) Light & Dark Color System**: Complete app-wide palette refresh (`#ffffff` / `#f7f8f8` / `#e3ecf6` / `#1e9df1` in Light; OLED `#000000` / `#17181c` / `#061622` / `#1c9cf0` in Dark), including the floating dictation pill, borders, semantic status colors, and synced `color-mix()` WebKit fallbacks.
- **Signature Sayro Acoustic Voice Orb**: Custom GPU-composited animated 5-bar waveform orb with concentric acoustic ripple rings (`ambient`, `listen`, `celebrate`, and `subtle` modes) replacing the old waving hand mascot across Onboarding, Product Tour, and About.
- **Studio UI & Motion System**: Layered specular surface depth, tonal category accents across the Sidebar & every settings view (**General**, **History**, **Models**, **Advanced**, **Post Process**, **About**), smooth tab-switch glide transitions, animated circular SVG progress ring, and staggered card entrances with full `prefers-reduced-motion` support.
- **21st.dev Animated Lucide Icons**: Replaced static navigation icons with crisp ISC-licensed Lucide `24×24` SVG icons from `21st.dev/inspiration/icons` enhanced with lightweight CSS hover micro-interactions (gliding slider handles, pulsing CPU core, rotating gear, twinkling sparkles, opening book, ticking history clock, tilting moon & rotating sun).
- **Visual-First Help & Tutorials + Guided Tour**: Redesigned **Help & Tutorials**, **Welcome** modal, and **Interactive Guided Tour** compact-first for Sayro's default `720 × 600` window — replacing long prose with animated mini-UI previews, live saved hotkey keycaps, and a compact interactive Post Process example sandbox.

### Fixed
- **Reliable Model Downloads for New Windows Users**: Replaced `hf-hub`'s Windows symlink & unretried rename flow with direct single-stream resumable HTTP downloads into `%APPDATA%\com.pais.handy\models\` (with Hugging Face + mirror fallback, catalog SHA-256 verification, `ensure_dir_exists` before disk-space checks, 8-attempt Defender-safe `rename_with_retry`, non-retryable error detection, and `Sayro/<version>` User-Agent). Existing `~/.cache/huggingface/hub` downloads remain supported automatically.
- **Removed All Remaining Handy Hand Logos & Mascot Remnants**: Deleted unused `SayroMascot.tsx` and `Mascot.tsx`, replaced the 28 KB traced hand SVG in `TrayIcon.tsx` with a crisp Sayro waveform mark (`~27 KB` smaller JS bundle), and removed dead wave/slap/burst keyframes and mascot CSS tokens.
- **Compact Fallback Version Sync**: Updated fallback version strings in `Sidebar.tsx`, `AboutSettings.tsx`, and `Footer.tsx` to `1.0.2`.

---

## [1.0.1] - 2026-12-19

### Changed
- **Floating Pill & Sound Sync**: Tightened floating pill entrance (`320–340 ms` spring pop-in, `300 ms` morph) to align with `flow` feedback chimes and warm-mic start timing.
- **UI/UX Polish**: Fixed vertical button wrapping in **Help & Tutorials**, fixed sidebar `"History"` descender clipping, unified `H3` row labels (`13.5 px / 19 px lh`), aligned sidebar/control heights & `10 px` radii, lifted dark-mode muted text contrast (`#94949e`), and aligned **About** directory rows.

### Fixed
- **Overlapping Feedback Chimes**: Added `FEEDBACK_GENERATION` cancellation so rapid taps (`<300 ms`), `Stop`, and `Escape` immediately cut off any in-flight start chime (eliminating overlap across `flow`, `pop`, and `marimba`).
- **Translation Consistency CI**: Synced all 28 locale files with `en/translation.json` (added missing `sidebar.tutorials` and `errors.*` keys, removed 2 obsolete `regularDictation` keys).

---

## [1.0.0] - 2026-12-19

### Added
- **Universal Windows Compatibility & Reliability**: Verified clean user-independent path isolation, added Windows free disk space prechecks (`GetDiskFreeSpaceExW`) before model downloads, and updated `scripts/build-release.ps1` to auto-stage MSVC C++ runtime DLLs for clean Windows machines.
- **Corrupted Settings Recovery**: Automatically backs up invalid/corrupted `settings_store.json` files to `.corrupt-<timestamp>.bak` before restoring defaults.
- **Plain-Language Error Notices**: Friendly user-facing explanations for recording, transcription, file transcription, paste fallback, and LLM model-list errors while preserving technical details in logs.

### Changed
- **Faster Warm Dictation**: Enabled `lazy_stream_close` by default (`30 s` idle keep-alive) to skip repeated WASAPI open/close latency on consecutive dictations.
- **Smarter LLM Fallback & Timeout**: Lowered post-processing timeout from `60 s` to `15 s` (including reasoning-disabled retries) and restricted legacy retries to HTTP 400/422 schema rejections so offline/auth/rate-limit errors never trigger duplicate requests.

### Fixed
- **Prevented Raw JSON Pasting**: Structured-output JSON parse failures or missing `transcription` fields now fall back cleanly to the local offline transcript.
- **GPU Load Fallback**: Preserved `ErrorKind::Backend` (plus Vulkan/OOM load errors) as `Response::BackendError` on `Request::Load` so the supervisor falls back to CPU automatically.
- **Model Download Safety**: Added `sync_all()` before rename, atomic temp-copy-rename for bundled models, overflow-safe byte counters, stale partial cleanup on mismatched size, non-empty file checks, mirror error reporting, and a duplicate-download guard for the language detector.
- **Audio Device Switching & Unplug Resilience**: Locked recording state during microphone changes to avoid discarding active audio, preserved saved mic preferences on temporary unplug fallback, and aligned persistence with runtime success.
- **Clipboard & Modifier Safety**: Added 3-attempt clipboard write retries for transient Windows locks, skipped post-paste sleep on failure, logged restore failures, stopped failing already-pasted output when post-paste copy fails, and guaranteed `Ctrl`/`Shift` release on error.
- **Clean WebView Assets & Portable Autostart**: Fixed `/sayro-icon.png` reference, added `public/favicon.ico`, skipped autostart registry writes in portable mode, and silenced Windows `os error 2` when disabling an unregistered Run key.

---

## [0.10.8] - 2026-12-18

### Added
- **Interactive Product Tour & Guided Onboarding**: Full step-by-step interactive tour inside Sayro covering **Model**, **Advanced**, **Post Process**, and **General** settings, plus live text-transformation sandboxes and **Help & Tutorials** individual section guides.
- **API Connection Verification**: Inline connection status badge in **Post Process** to validate provider endpoints and user-entered API keys before dictating.
- **Comprehensive GitHub Documentation & Templates**: Added structured issue templates, security/privacy guide, support troubleshooting docs, changelog, and updated repository showcase.

### Changed
- **Visual & Theme Polish**: Refined dark and light color tokens, contrast, spacing, and Apple-inspired floating dictation pill transitions.
- **Lazy-Loaded Settings Sections**: Improved main window responsiveness by lazily loading heavy settings views.
- **Security & Privacy Hardening**: Verified zero hardcoded API keys in builds; user-supplied API keys remain strictly local.

---

## [0.10.7] - 2026-12-17

### Added
- **AI Provider Connection Badge**: Test connectivity for OpenAI-compatible, Anthropic, Groq, Cerebras, OpenRouter, and custom endpoints directly inside **Post Process**.

### Changed
- **Windows-Only Build Pipeline**: Removed non-Windows bundling/platform CI artifacts so builds target Windows (`x64` NSIS) cleanly.

---

## [0.10.6] - 2026-12-17

### Added
- **Combined Online + Offline Post-Processing**: Automatic fallback to local rule-based cleanup and formatting when offline, paired with optional LLM post-processing when connected with a user-provided API key.
- **Shortcut Presets**: One-click shortcut presets (`Ctrl+Space`, `Alt+Space`, `Ctrl+Shift+Space`, `F9`) alongside custom key recording.
- **In-App Update Toast**: Live notification toast with one-click download and install via Tauri updater.
- **Custom NSIS Installer Art**: Branded Windows installer sidebar and header graphics.

---

## [0.10.5] - 2026-12-16

### Added
- **UI Design System Update**: Updated sidebar, cards, badges, models screen, and smooth spring animations for the floating overlay pill.
- **Core Audit Fixes**: Resolved model loading, overlay synchronization, and persistence edge cases across settings and recording state.

---

## [0.10.4] - 2026-12-15

### Changed
- **Full Rebrand to Sayro**: Migrated application metadata, Windows installer metadata, and UI branding from upstream Handy to **Sayro**.

---

## [0.10.3] - 2026-12-14

### Added
- Initial Windows Tauri v2 + Rust codebase with local Parakeet/Whisper/Canary/Nemotron/Cohere speech recognition, Silero VAD, floating dictation overlay, history management, and customizable shortcuts.
