<div align="center">
  <img src="src-tauri/icons/icon.png" alt="Sayro Logo" width="96" height="96" />
  <h1>Sayro</h1>
  <p><strong>Sayro – Your Voice, Your Workflow, Your Control.</strong></p>
  <p>
    An offline-first Windows desktop voice-to-text application built with Tauri and Rust, combining local speech recognition models, a floating dictation overlay, and customizable text post-processing.
  </p>

  <p>
    <a href="https://github.com/shubham-hub9084/Sayro/releases/latest">
      <img src="https://img.shields.io/github/v/release/shubham-hub9084/Sayro?style=flat-square&label=Latest%20Release&color=2563eb" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11%20x64-0078D6?style=flat-square&logo=windows" alt="Windows 10/11 x64" />
    <a href="./LICENSE">
      <img src="https://img.shields.io/github/license/shubham-hub9084/Sayro?style=flat-square&color=16a34a" alt="License" />
    </a>
    <a href="https://github.com/shubham-hub9084/Sayro/actions/workflows/test.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/shubham-hub9084/Sayro/test.yml?branch=main&style=flat-square&label=CI%20Tests" alt="CI Tests" />
    </a>
    <a href="https://github.com/shubham-hub9084/Sayro/stargazers">
      <img src="https://img.shields.io/github/stars/shubham-hub9084/Sayro?style=flat-square" alt="GitHub Stars" />
    </a>
    <a href="https://github.com/shubham-hub9084/Sayro/issues">
      <img src="https://img.shields.io/github/issues/shubham-hub9084/Sayro?style=flat-square" alt="GitHub Issues" />
    </a>
  </p>

  <p>
    <a href="#-download-sayro">Download for Windows</a> •
    <a href="#-meet-sayro">Meet Sayro</a> •
    <a href="#-feature-highlights">Features</a> •
    <a href="#-privacy--local-processing">Privacy</a> •
    <a href="#-system-requirements">Requirements</a> •
    <a href="./SUPPORT.md">Support</a>
  </p>
</div>

---

## Download Sayro

Sayro is distributed as a native **Windows 10/11 (64-bit)** installer so you can start dictating without setting up Python, build tools, or command-line dependencies.

<p>
  <a href="https://github.com/shubham-hub9084/Sayro/releases/latest">
    <img src="https://img.shields.io/badge/Download%20for%20Windows%20(x64)-GitHub%20Latest%20Release-2563eb?style=for-the-badge&logo=windows" alt="Download Sayro for Windows" />
  </a>
</p>

- **Latest Stable Release:** [Download Latest Windows Installer (`Sayro_<version>_x64-setup.exe`)](https://github.com/shubham-hub9084/Sayro/releases/latest)
- **All Releases & Changelogs:** [Browse GitHub Releases](https://github.com/shubham-hub9084/Sayro/releases)

### Release Assets

| Asset | Purpose |
| --- | --- |
| `Sayro_<version>_x64-setup.exe` | Standard Windows NSIS installer (also supports `/PORTABLE` CLI flag) |
| `Sayro_<version>_x64-setup.exe.sig` | Cryptographic signature verified by Sayro's built-in updater |
| `latest.json` | Update manifest used by **Settings → About → Check for Updates** |

### Installation Instructions

1. Open the [Latest GitHub Release](https://github.com/shubham-hub9084/Sayro/releases/latest).
2. Download `Sayro_<version>_x64-setup.exe` under **Assets**.
3. Run the installer. *(If **Windows SmartScreen** shows a warning on an unsigned community release, click **More info → Run anyway**. On Windows 11 PCs with **Smart App Control** turned On, unsigned installers are blocked without a "Run anyway" button until SignPath Foundation code signing is enabled — see [CODE_SIGNING_POLICY.md](./CODE_SIGNING_POLICY.md) and [SUPPORT.md](./SUPPORT.md).)*
4. Follow the guided Windows setup steps.
5. Launch **Sayro** from the Start Menu or Desktop shortcut.
6. Complete the interactive **First-Time Product Tour** to download a speech model and configure your global hotkey (`Ctrl + Space` by default).

> **Updating & Uninstalling:** Sayro automatically checks GitHub Releases (can be toggled in **Settings → About**) and prompts with a one-click update toast when a new version is published. To uninstall, use **Windows Settings → Apps → Installed apps → Sayro** — at the end of uninstall, Sayro asks whether to **keep your downloaded AI speech models** (recommended) or **completely delete all models and app data**.

---

## Meet Sayro

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/general.png" alt="Sayro General Settings" width="100%" />
      <br />
      <strong>General & Shortcuts</strong> — Global hotkeys, presets, language selection & microphone controls
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/models.png" alt="Sayro Models Management" width="100%" />
      <br />
      <strong>Model Manager</strong> — Download, switch, and manage local offline speech recognition models
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/post-processing.png" alt="Sayro Post Processing" width="100%" />
      <br />
      <strong>Post Processing</strong> — Offline cleanup rules + optional user-configured LLM rewriting
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/advanced.png" alt="Sayro Advanced Settings" width="100%" />
      <br />
      <strong>Advanced Controls</strong> — Floating pill overlay, paste method, auto-unload & startup options
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/help-tutorials.png" alt="Sayro Help & Tutorials" width="100%" />
      <br />
      <strong>Help & Tutorials</strong> — Visual-first guides, Voice Orb progress ring & live hotkey dock
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/welcome.png" alt="Sayro Welcome Onboarding Modal" width="100%" />
      <br />
      <strong>Product Tour Welcome</strong> — Compact 4-step visual roadmap with Acoustic Voice Orb
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/history.png" alt="Sayro Transcription History" width="100%" />
      <br />
      <strong>Transcription History</strong> — Search, star, copy, retry, or transcribe local audio files
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/tour.png" alt="Sayro Interactive Product Tour" width="100%" />
      <br />
      <strong>Interactive Guided Tour</strong> — Visual step previews, spotlight ring & live Post Process sandbox
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/about.png" alt="Sayro About Screen" width="75%" />
  <br />
  <strong>About & Diagnostics</strong> — Sayro Voice Orb identity card, app data/log directories & one-click updates
</p>

---

## What's New in v1.0.2

- **Twitter (`@serafimcloud`) Light & Dark Theme:** Refreshed palette across the entire app and floating pill (OLED `#000000` / `#17181c` / `#1c9cf0` Dark; `#ffffff` / `#f7f8f8` / `#1e9df1` Light).
- **Sayro Acoustic Voice Orb:** Custom animated 5-bar waveform orb with concentric pulse rings replacing the old waving hand mascot everywhere.
- **Complete Hand Logo Cleanup:** Deleted unused `SayroMascot.tsx` & `Mascot.tsx`, replaced the 28 KB hand SVG in `TrayIcon.tsx` with a clean Sayro waveform mark, and removed dead wave/slap/burst CSS.
- **Studio UI, Motion & 21st.dev Animated Icons:** Layered depth, tonal category accents, smooth tab transitions, and ISC-licensed Lucide hover-animated icons across the Sidebar and page headers.
- **Visual-First Help & Tutorials + Guided Tour:** Compact `720 × 600`-friendly redesign with mini-UI step previews, animated circular progress ring, and live saved hotkey keycaps.
- **Reliable Model Downloads for New Windows Users:** Direct resumable HTTP downloads into `%APPDATA%\com.sayro.app\models\` with mirror fallback, SHA-256 verification, and Windows Defender-safe rename retries.

See [CHANGELOG.md](./CHANGELOG.md) for the complete version history.

---

## Feature Highlights

### Speech Recognition
- **Instant Global Dictation:** Press and hold or toggle your hotkey (`Ctrl + Space`, `Alt + Space`, `Ctrl + Shift + Space`, `F9`, or custom keybinds) to dictate directly into any active Windows application.
- **Voice Activity Detection (Silero VAD):** Filters silence and handles longer speech segments with optional long-form chunking.
- **Audio File Transcription:** Import local audio files from **History → Transcribe File** to convert saved recordings into searchable text.

### Local AI Models
- **Supported Architectures:** Supports local **Parakeet**, **Whisper**, **Canary**, **Nemotron**, and **Cohere** models selectable in **Models**.
- **Built-in Model Manager:** View accuracy/speed indicators, file sizes, and supported languages; download, pause/cleanup partial files, switch active models, or delete unused weights from disk.
- **Smart Memory Management:** Automatically unloads idle models after a user-selected timeout to free system RAM/VRAM.

### Combined Post Processing
- **Offline Rule Cleanup:** Built-in voice punctuation, filler-word removal, smart list formatting, and custom vocabulary words work 100% offline.
- **Optional AI Post-Processing:** Connect your own API key (Groq, OpenAI, Anthropic, OpenRouter, Cerebras, or a custom OpenAI/Anthropic-compatible endpoint) with a live **Connection Test** badge and automatic fallback to offline formatting when disconnected.

### Advanced Desktop Controls
- **Floating Dictation Pill:** Smooth Minimal or Live floating overlay positioned cleanly near the top or bottom of your screen without stealing window focus.
- **Flexible Text Insertion:** Choose between Clipboard paste (`Ctrl + V`, `Ctrl + Shift + V`, `Shift + Insert`), simulated typing (`Direct`), or clipboard-only mode with clipboard restoration options.
- **Dark & Light Themes + Multi-Language UI:** Switch themes anytime from the sidebar footer.

### Onboarding & Diagnostics
- **Interactive Product Tour:** First-time users get a guided tour across **Model**, **Advanced**, **Post Process**, and **General** settings, re-accessible anytime under **Help & Tutorials**.

---

## Privacy & Local Processing

Sayro processes your speech **locally on your Windows machine** by default:

| Operation | Where It Runs | Data Sent Externally |
| --- | --- | --- |
| Microphone Capture & Silero VAD | Local (Windows) | None |
| Speech-to-Text (`Parakeet`, `Whisper`, `Canary`, `Nemotron`, `Cohere`) | Local (Vulkan GPU / CPU) | None |
| Recordings (`sayro-*.wav`) & `history.db` | Local (`%APPDATA%\com.sayro.app` or `<exe>\Data` in Portable mode) | None |
| Rule-Based Post Processing (Punctuation, Fillers, Lists) | Local | None |
| Speech Model Downloads | Direct download from Hugging Face / configured mirrors | Requested only when you click Download |
| Update Checks | GitHub Releases (`latest.json`) | Requested on startup / **Check for Updates** when enabled |
| Optional AI Post Processing | Your configured LLM provider endpoint | Only enabled if **you** enable AI Post Processing and supply your own API key |

Sayro includes **zero telemetry** and ships with **no bundled or hardcoded API keys**. See [SECURITY.md](./SECURITY.md) for full details.

---

## System Requirements

| Requirement | Minimum / Recommended |
| --- | --- |
| **Operating System** | Windows 10 (64-bit) or Windows 11 (64-bit) *(Tested on Windows 10/11 x64)* |
| **Memory (RAM)** | 8 GB RAM recommended *(varies by chosen speech model, e.g., larger Whisper models need more RAM)* |
| **Storage Space** | ~200 MB for the app + **500 MB – 3 GB+ per downloaded speech model** |
| **Processor / GPU** | 64-bit x86_64 CPU; Vulkan-compatible GPU recommended for faster Whisper inference *(automatic CPU fallback)* |
| **Internet Connection** | Required only for downloading speech models, checking app updates, or using optional cloud AI post-processing |

---

## FAQ

**Does Sayro work offline?**
Yes. Once you download a speech model in **Models**, dictation, Silero VAD, voice punctuation, filler removal, smart lists, custom words, and history work completely offline.

**Where are my recordings and models stored?**
By default in `%APPDATA%\com.sayro.app` (you can inspect both data and log folders directly inside **Settings → About**). Existing installs automatically migrate from the legacy `com.pais.handy` folder on first launch. If launched with the portable flag (`/PORTABLE`), data stays alongside the executable in a `Data` folder.

**Why do I need an API key for AI Post Processing?**
Cloud LLM rewriting (such as grammar refinement via Groq, OpenAI, Anthropic, etc.) requires your own provider API key entered locally in **Post Process**. Sayro does not bundle paid API credentials. If you do not configure a key or are offline, local rule-based cleanup still runs.

**How do I report a bug or installation problem?**
Visit [SUPPORT.md](./SUPPORT.md) for common fixes, or open an issue using our structured templates under [GitHub Issues](https://github.com/shubham-hub9084/Sayro/issues/new/choose).

---

## Documentation & Community

- [Changelog (`CHANGELOG.md`)](./CHANGELOG.md) — Release notes and version history
- [Build Guide (`BUILD.md`)](./BUILD.md) — Compile Sayro from source on Windows
- [Contributing Guide (`CONTRIBUTING.md`)](./CONTRIBUTING.md) — Pull request workflow and checks
- [Support & Troubleshooting (`SUPPORT.md`)](./SUPPORT.md) — Common Windows & model troubleshooting
- [Security Policy (`SECURITY.md`)](./SECURITY.md) — Privacy details and vulnerability reporting
- [Code Signing Policy (`CODE_SIGNING_POLICY.md`)](./CODE_SIGNING_POLICY.md) — Build provenance, roles & SignPath Foundation signing policy
- [Code of Conduct (`CODE_OF_CONDUCT.md`)](./CODE_OF_CONDUCT.md) — Community participation standards
- [License (`LICENSE`)](./LICENSE) — MIT License
