# Security Policy

## Privacy & Data Architecture

Sayro is designed with a local-first architecture for Windows:

- **Local Speech Recognition:** All supported speech recognition models (Parakeet, Whisper, Canary, Nemotron, Cohere) and Voice Activity Detection (Silero VAD) execute **locally on your Windows PC**. Raw microphone audio is not sent to Sayro servers or any third-party cloud service during transcription.
- **Local Storage:** Recordings (`sayro-*.wav`), transcript history (`history.db`), downloaded speech models, and application preferences are stored locally in `%APPDATA%\com.sayro.app` (or `<executable_folder>\Data` when running in portable mode). Existing legacy `com.pais.handy` data migrates automatically on first launch.
- **API Keys:** If you enable optional **AI Post Processing** with an external LLM provider (such as Groq, OpenAI, Anthropic, OpenRouter, Cerebras, or a custom endpoint), your API key is entered by you locally and stored in your local settings file—never hardcoded or committed in source builds, and omitted from application logs.
- **External Network Connections:** Network requests occur only when:
  1. You explicitly start a model download (from Hugging Face / configured model mirrors).
  2. You enable or trigger update checks against [GitHub Releases](https://github.com/shubham-hub9084/Sayro/releases).
  3. You explicitly enable **AI Post Processing** and configure a provider API key or custom endpoint (only the transcribed text prompt is sent to your chosen provider).
- **Auto-Update Verification:** Tauri's updater verifies update packages downloaded from GitHub Releases against the bundled public signing key and `.sig` signature files before applying updates.

## Supported Versions

Security fixes are applied to the latest release line:

| Version | Supported |
| --- | --- |
| `1.0.x` (Latest) | Yes |
| `< 1.0.0` | Please upgrade to latest |

## Reporting a Vulnerability

If you discover a security vulnerability in Sayro (for example, unsafe command execution, update verification bypass, credential leakage, or path traversal):

1. **Do not** open a public GitHub issue with exploit details or sensitive traces.
2. Check if [GitHub Private Vulnerability Reporting](https://github.com/shubham-hub9084/Sayro/security/advisories/new) is enabled on the repository and submit an advisory there, or open a brief issue requesting a private channel without disclosing technical exploit details.
3. Include as much of the following as possible:
   - Affected Sayro version and Windows version
   - Component or file path involved
   - Clear reproduction steps or proof-of-concept
   - Potential impact

## Handling Sensitive Information in Reports

When submitting logs or bug reports, never include:
- API keys (`gsk_...`, `sk-...`, etc.)
- Private audio recordings or sensitive dictation transcripts
- Personal system credentials
