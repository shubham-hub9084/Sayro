<div align="center">
  <img src="public/sayro-icon.png" alt="Sayro" width="110" />
  <h1>Sayro</h1>
  <p><strong>Offline-first AI voice-to-text desktop app for Windows.</strong></p>
  <p>Press a shortcut, speak naturally, and have clean, formatted text typed straight into any app — completely on your machine.</p>
  <p>
    <a href="https://github.com/shubham-hub9084/Sayro/releases/latest"><strong>Download Latest Release (.exe)</strong></a>
  </p>
</div>

---

## Key Features

- **100% Offline & Private** — Speech recognition runs locally on your PC with **Vulkan GPU acceleration** and automatic **CPU fallback**. No audio leaves your computer.
- **Upgraded Filler Word Removal** — Automatically strips hesitation sounds (`hmm`, `ummm`, `uh`, `ah`, `er`) and accidental repetitions while keeping punctuation natural.
- **Smart List Formatting** — Turns spoken lists into clean bullet points or numbered lists (e.g., *"I need to buy milk, eggs, bread and butter"* → bulleted list).
- **Developer Mode** — Offline recognition for programming syntax (`===`, `=>`, `::`), filenames (`index.tsx`, `Cargo.toml`, `.env`), `camelCase` / `PascalCase` / `snake_case` / `kebab-case`, CLI commands & flags (`git commit -m`, `cargo build --release`), and technical terminology, while preserving code blocks.
- **Voice Punctuation** — Speak `parenthesis`, `bracket`, `brace`, `quotation mark`, `inverted comma`, `question mark`, `comma`, `full stop`, `forward slash`, `colon`, `new line`, and more with smart spacing & auto-pairing.
- **Obsidian-Black Recording Overlay** — Compact, smooth, always-on-top floating pill with live waveform visualization and transcribing spinner.
- **Flow Audio Chimes** — Soft, velvety start and stop sound effects.
- **Model Catalog & Local Cache** — Supports Whisper, Parakeet (e.g., `Parakeet TDT 0.6B v3`), Cohere Transcribe, Qwen3-ASR, Moonshine, and more, reusing the shared Hugging Face cache.
- **History & File Transcription** — Local SQLite history with audio playback, retry, and drag-and-drop file transcription.
- **Built-in Auto-Updater** — Signed Windows updates delivered directly via GitHub Releases.

---

## Installation (Windows 10 / 11 x64)

1. Download **`Sayro_0.10.3_x64-setup.exe`** from the [Releases](https://github.com/shubham-hub9084/Sayro/releases/latest) page.
2. Double-click the installer to set up Sayro (adds Start Menu & Desktop shortcuts).
   - If Windows SmartScreen appears, click **More info → Run anyway**.
3. On first launch, choose and download your preferred offline speech model (recommended: **Parakeet TDT 0.6B v3**).
4. Hold or tap your global shortcut, speak, and release — Sayro pastes directly into the active window.

---

## Development Setup (Windows)

### Prerequisites
- [Rust](https://rustup.rs/) (latest stable `x86_64-pc-windows-msvc`)
- [Bun](https://bun.sh/)
- Visual Studio 2022 Build Tools (Desktop development with C++)
- [CMake](https://cmake.org/download/) (`winget install Kitware.CMake`)
- [Vulkan SDK](https://vulkan.lunarg.com/sdk/home) (`winget install KhronosGroup.VulkanSDK`)

### Run Locally
```powershell
git clone https://github.com/shubham-hub9084/Sayro.git
cd Sayro
bun install
bun run tauri dev
```

### Build Signed Windows Installer & Update Manifest
```powershell
.\scripts\build-release.ps1 -Notes "Release notes here"
```
This outputs both `Sayro_<version>_x64-setup.exe` and `latest.json` under `src-tauri\target\release\bundle\nsis\`.

---

## Running Tests

```powershell
# Rust unit tests
cd src-tauri
cargo test --lib

# Frontend lint, typecheck & build
bun run lint
bun run build
```

---

## License

MIT — see [LICENSE](LICENSE).
