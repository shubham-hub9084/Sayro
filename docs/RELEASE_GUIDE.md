# Sayro — Release & Auto-Update Guide (Windows)

Follow these steps whenever you make changes to **Sayro** and want every installed PC to receive the update automatically.

---

## Step 1: Make & Verify Your Changes

```powershell
cd "c:\Users\sahus\OneDrive\Desktop\Projects\Sayro\Sayro"
bun run build
```

---

## Step 2: Bump the Version Number (All 3 Files)

Increment the version (e.g. `0.10.3` → `0.10.4`) in:

1. [package.json](../package.json) — `"version"`
2. [tauri.conf.json](../src-tauri/tauri.conf.json) — `"version"`
3. [Cargo.toml](../src-tauri/Cargo.toml) — `version`

*(Optional: add release notes in `src/content/release-notes/` for the in-app What's New dialog.)*

---

## Step 3: Commit & Push to GitHub

```powershell
cd "c:\Users\sahus\OneDrive\Desktop\Projects\Sayro\Sayro"
git add -A
git commit -m "chore: release v0.10.4"
git push origin main
```

---

## Step 4: Build the Signed Installer + `latest.json`

Run [build-release.ps1](../scripts/build-release.ps1):

```powershell
cd "c:\Users\sahus\OneDrive\Desktop\Projects\Sayro\Sayro"
.\scripts\build-release.ps1 -Notes "Describe what's new in v0.10.4"
```

- When prompted for the signing key password (`Decrypting updater signing key`), press **Enter** (your key at `C:\Users\sahus\.tauri\sayro.key` has no password).
- Output files in `src-tauri\target\release\bundle\nsis\`:
  - `Sayro_<version>_x64-setup.exe`
  - `latest.json`

---

## Step 5: Publish on GitHub Releases

1. Open [Create a New Release on GitHub](https://github.com/shubham-hub9084/Sayro/releases/new)
2. Set **Tag** to `v0.10.4` *(must match the version in `latest.json`)*
3. Set **Release title** to `Sayro v0.10.4 — Windows Update`
4. Attach **both** files from `src-tauri\target\release\bundle\nsis\`:
   - `Sayro_0.10.4_x64-setup.exe`
   - `latest.json`
5. Click **Publish release**

---

## How Other PCs Receive the Update

Sayro checks `https://github.com/shubham-hub9084/Sayro/releases/latest/download/latest.json` automatically on launch (or via **Check for updates** in the footer), verifies the installer against your public key, downloads it, and restarts into the new version.

> **Important:** Keep a private backup of `C:\Users\sahus\.tauri\sayro.key`. Never commit it to Git, and never lose it—installed apps will only accept updates signed with this key.
