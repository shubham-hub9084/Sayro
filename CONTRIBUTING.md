# Contributing to Sayro

Thank you for your interest in contributing to **Sayro**! Contributions of bug fixes, documentation improvements, localization updates, and performance enhancements are welcome.

## Getting Started

1. **Fork and Clone the Repository**
   ```powershell
   git clone https://github.com/shubham-hub9084/Sayro.git
   cd Sayro
   ```
2. **Follow the Build Guide**
   See [BUILD.md](./BUILD.md) for Windows prerequisites (Node.js/npm or Bun, Rust toolchain, Visual Studio Build Tools, and Vulkan SDK).
3. **Create a Feature Branch**
   ```powershell
   git checkout -b fix/your-change-summary
   ```

## Development Workflow

- Install dependencies:
  ```powershell
  npm install
  ```
- Run the desktop app in development mode:
  ```powershell
  npm run tauri dev
  ```
- Run checks before committing:
  ```powershell
  npm run lint
  npm run build
  cd src-tauri
  cargo test --lib
  ```

## Pull Request Guidelines

- Keep pull requests focused on one change or fix.
- Verify that both frontend (`npm run lint` + `npm run build`) and Rust (`cargo test --lib`) checks pass cleanly.
- Never commit API keys, `.env` credentials, local recordings, or test artifacts.
- Update [CHANGELOG.md](./CHANGELOG.md) notes or documentation if your change affects user-facing behavior.
- Fill out the [Pull Request Template](./.github/PULL_REQUEST_TEMPLATE.md), including screenshots if you modified UI screens.

## Reporting Bugs & Suggesting Features

- Check [existing issues](https://github.com/shubham-hub9084/Sayro/issues) first to avoid duplicates.
- Use the issue templates in [New Issue](https://github.com/shubham-hub9084/Sayro/issues/new/choose) for Bugs, Feature Requests, Installation Problems, Model Download Problems, or General Support.

## Community Standards

Please follow our [Code of Conduct](./CODE_OF_CONDUCT.md) in all interactions.
