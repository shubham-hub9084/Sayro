# Changelog

All notable changes to **Sayro** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
