# Changelog

All notable changes to **Sayro** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
