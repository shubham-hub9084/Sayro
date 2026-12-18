<div align="center">
  <img src="src-tauri/icons/icon.png" alt="Sayro Logo" width="112" />
  <h1>Sayro</h1>
  <p><strong>Offline-first AI voice-to-text desktop app for Windows.</strong></p>
  <p>
    Press a single shortcut, speak naturally, and paste clean, formatted text into any Windows application — powered by local speech models with optional cloud AI grammar polishing and automatic offline fallback.
  </p>
  <p>
    <a href="https://github.com/shubham-hub9084/Sayro/releases/latest">
      <img src="https://img.shields.io/github/v/release/shubham-hub9084/Sayro?style=for-the-badge&color=e11d48&label=Latest%20Release" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011%20x64-0ea5e9?style=for-the-badge&logo=windows" alt="Windows 10/11 x64" />
    <img src="https://img.shields.io/badge/Built%20With-Tauri%20v2%20%7C%20Rust%20%7C%20React-18181b?style=for-the-badge" alt="Tauri v2 Rust React" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge" alt="MIT License" />
    </a>
  </p>
  <p>
    <a href="https://github.com/shubham-hub9084/Sayro/releases/latest"><strong>Download Latest Windows Installer (.exe)</strong></a>
    &nbsp;&middot;&nbsp;
    <a href="#key-features">Features</a>
    &nbsp;&middot;&nbsp;
    <a href="#installation-windows-10--11-x64">Installation</a>
    &nbsp;&middot;&nbsp;
    <a href="#development-setup-windows">Development</a>
  </p>
</div>

---

## Screenshots

<table>
  <tr>
    <td width="50%">
      <strong>General, Shortcuts &amp; Audio</strong><br />
      <img src="docs/screenshots/general.png" alt="Sayro General & Shortcuts" />
    </td>
    <td width="50%">
      <strong>Offline Speech Models</strong><br />
      <img src="docs/screenshots/models.png" alt="Sayro Offline Models" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Cleanup &amp; AI Post-Processing</strong><br />
      <img src="docs/screenshots/post-processing.png" alt="Sayro Post Processing" />
    </td>
    <td width="50%">
      <strong>About &amp; Auto-Updater</strong><br />
      <img src="docs/screenshots/about.png" alt="Sayro About & Auto-Updater" />
    </td>
  </tr>
</table>

---

## Key Features

### Speech & Offline Intelligence
- **100% Offline Speech Recognition** — Runs locally on your PC using **Vulkan GPU acceleration** with automatic **CPU fallback**. Audio never leaves your machine for transcription.
- **Multi-Engine Model Catalog** — Download and manage **Parakeet** (e.g. `Parakeet TDT 0.6B v3`), **Whisper**, **Canary**, **Nemotron**, **Cohere Transcribe**, **Qwen3-ASR**, and **Moonshine** with integrity verification and local caching.
- **Voice Activity Detection (VAD)** — Bundled **Silero VAD v6.2** for accurate speech segmentation and low idle CPU usage.

### Smart Cleanup & Hybrid AI Post-Processing
- **Combined Single-Shortcut Workflow** — Use one shortcut (`Ctrl + Space` by default) for everything. When **AI Post Processing** is enabled and you are online, Sayro polishes grammar, spelling, punctuation, and numbers; if you are offline or unreachable, it **automatically falls back** to your local offline transcript.
- **Bring Your Own API Key** — Supports **Groq**, **OpenAI**, **Anthropic**, **OpenRouter**, **Cerebras**, and **Custom OpenAI/Anthropic-compatible endpoints** with automatic model discovery and one-click connection testing.
- **Local Cleanup & Formatting** — Built-in offline filler-word removal (`um`, `uh`, `hmm`), smart bullet/numbered list formatting, voice punctuation (`comma`, `period`, `question mark`, `new line`), and custom vocabulary terms.
- **Developer Mode** — Preserves code identifiers (`camelCase`, `PascalCase`, `snake_case`, `kebab-case`), filenames (`Cargo.toml`, `index.tsx`), CLI flags, and operators (`===`, `=>`, `::`).

### Desktop Experience
- **Floating Dictation Pill** — Always-on-top overlay with smooth spring animations, live audio waveform, and polishing/transcribing status.
- **Flexible Shortcuts & Presets** — One-click presets (`Ctrl + Space`, `Alt + Space`, `Ctrl + Shift + Space`, `F9`) or record any custom key combination, with Push-to-Talk, Toggle, or Hold-or-Toggle activation.
- **History & File Transcription** — Local SQLite history with audio playback, retry, and drag-and-drop audio file transcription.
- **Signed Auto-Updates** — Automatic background and focus update checks with an animated update notification and in-app installer via GitHub Releases (`latest.json`).

---

## Default Shortcuts (Windows)

| Action | Default Shortcut | Quick Presets |
| :--- | :--- | :--- |
| **Start / Stop Dictation** | `Ctrl + Space` | `Ctrl + Space`, `Alt + Space`, `Ctrl + Shift + Space`, `F9` (or any custom shortcut) |
| **Cancel Recording** | `Esc` | Customizable in **General** |

---

## Installation (Windows 10 / 11 x64)

1. Download **`Sayro_<version>_x64-setup.exe`** from the [**Latest Release**](https://github.com/shubham-hub9084/Sayro/releases/latest) page.
2. Run the installer to set up Sayro (adds Start Menu & Desktop shortcuts).
   - If Windows SmartScreen appears on first launch, click **More info → Run anyway**.
3. On first launch, download your preferred offline speech model (recommended: **Parakeet TDT 0.6B v3**).
4. Press `Ctrl + Space`, speak, and release — Sayro types directly into your active window.

---

## Development Setup (Windows)

### Prerequisites
- [Rust](https://rustup.rs/) (stable `x86_64-pc-windows-msvc`)
- [Node.js](https://nodejs.org/) (v20+)
- Visual Studio 2022 Build Tools (**Desktop development with C++**)
- [CMake](https://cmake.org/download/) (`winget install Kitware.CMake`)
- [Vulkan SDK](https://vulkan.lunarg.com/sdk/home) (`winget install KhronosGroup.VulkanSDK`)

### Run Locally
```powershell
git clone https://github.com/shubham-hub9084/Sayro.git
cd Sayro
npm install
npm run tauri -- dev
```

### Build Windows Installer
```powershell
npm run tauri -- build
```
Outputs `Sayro_<version>_x64-setup.exe` under `src-tauri\target\release\bundle\nsis\`.

---

## Running Tests

```powershell
# Rust unit tests
cd src-tauri
cargo test --lib

# Frontend lint, typecheck & production build
npm run lint
npm run build
```

---

## License

MIT — see [LICENSE](LICENSE).
