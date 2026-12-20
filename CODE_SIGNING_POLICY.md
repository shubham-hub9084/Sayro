# Code Signing Policy

This policy documents how **Sayro** Windows binaries are built, reviewed, approved, and (upon program approval) code-signed through the **SignPath Foundation** open-source program.

> **Status:** Application preparation — free code signing will be enabled via [SignPath.io](https://signpath.io/) with certificates issued by the [SignPath Foundation](https://signpath.org/) once approved.

## Purpose & Attribution

When active, Windows release installers (`Sayro_<version>_x64-setup.exe`) are signed to verify publisher identity and build provenance for users.

*Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).*

## Build & Provenance

- **Source Repository:** Public, MIT-licensed repository at [github.com/shubham-hub9084/Sayro](https://github.com/shubham-hub9084/Sayro).
- **Build Environment:** Release binaries are built exclusively on official **GitHub-hosted runners** (`windows-latest`) via GitHub Actions (`.github/workflows/release.yml` and `.github/workflows/build.yml`) with Rust build caching disabled (`no-cache: true`) for releases.
- **No Proprietary Code:** Sayro contains no closed-source or proprietary components developed by its maintainers. Only Sayro's own application binaries/installers are submitted for signing; upstream third-party open-source DLLs are bundled as part of the package, not independently signed under this project.
- **Update Integrity:** Tauri updater packages are additionally signed with a `minisign` keypair and verified via `.sig` files and `latest.json`.

## Team Roles & Security Controls

All team members with write, review, or approval access to the repository and SignPath project are required to use Multi-Factor Authentication (MFA).

| Role | Responsibility | Current Members |
| --- | --- | --- |
| **Committer / Author** | Develops code, submits changes, and maintains the repository | [`@shubham-hub9084`](https://github.com/shubham-hub9084) |
| **Reviewer** | Reviews pull requests and external contributions before merge | [`@shubham-hub9084`](https://github.com/shubham-hub9084) |
| **Approver** | Reviews release workflow provenance and approves signing requests | [`@shubham-hub9084`](https://github.com/shubham-hub9084) |

## Privacy Policy

Sayro will **not** transfer any information to other networked systems unless specifically requested by the user or required by the user's explicit configuration:

- **Local Processing:** Speech recognition models, Voice Activity Detection (Silero VAD), recordings (`sayro-*.wav`), transcript history (`history.db`), and rule-based formatting execute **locally on the user's Windows device**.
- **No Telemetry:** Sayro includes no analytics, tracking, or background data collection.
- **Optional User-Initiated Network Requests:**
  1. Downloading speech recognition models from Hugging Face / configured mirrors when started by the user.
  2. Checking GitHub Releases (`latest.json`) for updates when update checks are enabled.
  3. Sending transcribed text to an external LLM endpoint **only** if the user explicitly enables AI Post Processing and supplies their own API key.

For full details and vulnerability reporting, see [SECURITY.md](./SECURITY.md).
