# Building Sayro from Source (Windows x64)

Sayro is a Tauri v2 desktop application targeting **Windows 10 and Windows 11 (x64)**.

## Prerequisites

Install the following tools on Windows before building:

1. **Git** (`git --version`)
2. **Node.js 20+** and **npm** (or **Bun** if running helper check scripts)
3. **Rust** (`rustup`, `rustc`, `cargo` — stable x86_64-pc-windows-msvc toolchain)
4. **Visual Studio Build Tools 2022** with the **Desktop development with C++** workload (MSVC compiler, Windows SDK, CMake)
5. **Vulkan SDK** (for GPU-accelerated ggml/Whisper compilation)
6. **LLVM / Clang** (for `bindgen` / native crate bindings if required by `PATH`)

For detailed Tauri Windows environment setup, refer to the official [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/#windows) guide.

## Install Dependencies

```powershell
git clone https://github.com/shubham-hub9084/Sayro.git
cd Sayro
npm install
```

## Run in Development Mode

```powershell
npm run tauri dev
```

This starts the Vite frontend dev server (`http://localhost:1420`) and compiles the Rust backend with hot-reload for the React frontend.

## Run Checks & Unit Tests

Frontend lint & TypeScript/Vite build:

```powershell
npm run lint
npm run build
```

Backend Rust library tests:

```powershell
cd src-tauri
cargo test --lib
```

## Build a Windows Installer (`.exe`)

```powershell
npm run tauri build
```

When complete, the compiled NSIS Windows installer is generated under:

```text
src-tauri\target\release\bundle\nsis\Sayro_<version>_x64-setup.exe
```

## Troubleshooting Builds

- **Missing MSVC / Linker errors:** Run from the *"x64 Native Tools Command Prompt"* or verify Desktop C++ Build Tools + Windows 10/11 SDK are installed.
- **Vulkan shader compilation failures:** Ensure the Vulkan SDK (`glslc`) is installed and on `PATH`.
- **Clean frontend build:** Delete `node_modules` and `dist`, then run `npm install` and `npm run build`.
