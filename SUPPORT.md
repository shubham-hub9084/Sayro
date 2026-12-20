# Support & Troubleshooting

Need help installing, configuring, or troubleshooting **Sayro** on Windows? Use the guide below before opening an issue.

## Quick Diagnostics

1. **Check Your Sayro Version & Paths**
   Open **Settings → About** to view:
   - Installed version (`1.0.x`)
   - App Data / Models directory (`%APPDATA%\com.pais.handy` or `<exe_dir>\Data` in Portable mode)
   - Logs directory (click **Open** to inspect recent log entries)

2. **Built-in Interactive Product Tour**
   Go to **Help & Tutorials** in the sidebar to launch the full guided walkthrough or individual section guides (**Model**, **Advanced**, **Post Process**, **General**).

## Common Windows Issues

### Installer, SmartScreen & Smart App Control Warnings
- **Windows SmartScreen** (*"Windows protected your PC"*): click **More info → Run anyway** on early community releases until Windows Authenticode signing is active.
- **Windows 11 Smart App Control** (*"Smart App Control blocked an app that may be unsafe"*): Smart App Control blocks all unsigned `.exe` files without a *"Run anyway"* button. While Sayro applies for free open-source Authenticode signing via **SignPath Foundation** (see [CODE_SIGNING_POLICY.md](./CODE_SIGNING_POLICY.md)), the installer can only run on PCs where Smart App Control is off (**Windows Security → App & browser control → Smart App Control settings**). *Note: Windows 11 typically prevents turning Smart App Control back on without resetting Windows.*
- Always download installers directly from the official [GitHub Releases](https://github.com/shubham-hub9084/Sayro/releases) page.

### Model Download Interrupted or Fails
- Verify internet access to Hugging Face (`huggingface.co`).
- Ensure at least **2–4 GB** of free disk space on the drive hosting `%APPDATA%` (or your portable folder).
- Delete any incomplete/corrupted model in **Models** and restart the download cleanly.

### No Text Pasted Into Active App
- Verify microphone permission is enabled in **Windows Settings → Privacy & security → Microphone**.
- Confirm your active input device is selected in **General → Microphone**.
- If an elevated (Administrator) window is focused while Sayro runs normally, Windows UIPI blocks simulated keystrokes unless Sayro runs at the same privilege level or you switch **Paste Method** in **Advanced**.
- Confirm your global shortcut in **General** (default: `Ctrl + Space`) does not conflict with another utility.

### Update Check Errors
- Verify you have an active internet connection and can reach `github.com`.
- Check **Settings → About → Check for Updates**. If an older release had an updater manifest change, download the latest installer manually once from [Releases](https://github.com/shubham-hub9084/Sayro/releases).

## Asking for Help

- **Installation Issues:** Use the [Installation Problem template](https://github.com/shubham-hub9084/Sayro/issues/new?template=installation_problem.md).
- **Model Issues:** Use the [Model Download Problem template](https://github.com/shubham-hub9084/Sayro/issues/new?template=model_download_problem.md).
- **Bugs & Crashes:** Use the [Bug Report template](https://github.com/shubham-hub9084/Sayro/issues/new?template=bug_report.md).
- **Questions & Usage Help:** Use the [General Support template](https://github.com/shubham-hub9084/Sayro/issues/new?template=general_support.md).
