//! Local Ollama integration for 100% offline, private LLM post-processing.
//! Detects an existing Ollama installation, starts the loopback server, lists
//! installed models, and pulls new models with streaming progress events.

use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use specta::Type;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::time::Duration;
use tauri::{AppHandle, Emitter};

const OLLAMA_API_BASE: &str = "http://127.0.0.1:11434";

#[derive(Debug, Clone, Serialize, Type)]
pub struct OllamaStatus {
    pub installed: bool,
    pub running: bool,
    pub binary_path: Option<String>,
    pub models: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct OllamaPullProgress {
    pub model: String,
    pub status: String,
    pub completed: u64,
    pub total: u64,
    pub percentage: f64,
}

#[derive(Deserialize)]
struct TagsResponse {
    #[serde(default)]
    models: Vec<TagModel>,
}

#[derive(Deserialize)]
struct TagModel {
    name: String,
}

#[derive(Deserialize)]
struct PullChunk {
    #[serde(default)]
    status: String,
    #[serde(default)]
    completed: Option<u64>,
    #[serde(default)]
    total: Option<u64>,
    #[serde(default)]
    error: Option<String>,
}

fn is_valid_ollama_model(name: &str) -> bool {
    let trimmed = name.trim();
    !trimmed.is_empty()
        && trimmed.len() <= 128
        && trimmed
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'.' | b'_' | b':' | b'/' | b'-'))
}

fn find_ollama_binary() -> Option<PathBuf> {
    if let Some(paths) = std::env::var_os("PATH") {
        let exe = if cfg!(windows) {
            "ollama.exe"
        } else {
            "ollama"
        };
        for dir in std::env::split_paths(&paths) {
            let candidate = dir.join(exe);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    #[cfg(target_os = "windows")]
    {
        if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
            let candidate = PathBuf::from(local_app_data)
                .join("Programs")
                .join("Ollama")
                .join("ollama.exe");
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    #[cfg(target_os = "macos")]
    {
        for path in [
            "/Applications/Ollama.app/Contents/Resources/ollama",
            "/opt/homebrew/bin/ollama",
            "/usr/local/bin/ollama",
        ] {
            let candidate = PathBuf::from(path);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    #[cfg(target_os = "linux")]
    {
        for path in ["/usr/local/bin/ollama", "/usr/bin/ollama"] {
            let candidate = PathBuf::from(path);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    None
}

async fn probe_ollama_models() -> Result<Vec<String>, ()> {
    let client = reqwest::Client::builder()
        .no_proxy()
        .timeout(Duration::from_secs(2))
        .build()
        .map_err(|_| ())?;
    let resp = client
        .get(format!("{OLLAMA_API_BASE}/api/tags"))
        .send()
        .await
        .map_err(|_| ())?;
    if !resp.status().is_success() {
        return Err(());
    }
    let body: TagsResponse = resp.json().await.map_err(|_| ())?;
    Ok(body.models.into_iter().map(|m| m.name).collect())
}

#[tauri::command]
#[specta::specta]
pub async fn get_ollama_status() -> Result<OllamaStatus, String> {
    let binary = find_ollama_binary();
    match probe_ollama_models().await {
        Ok(models) => Ok(OllamaStatus {
            installed: true,
            running: true,
            binary_path: binary.map(|p| p.to_string_lossy().to_string()),
            models,
        }),
        Err(()) => Ok(OllamaStatus {
            installed: binary.is_some(),
            running: false,
            binary_path: binary.map(|p| p.to_string_lossy().to_string()),
            models: Vec::new(),
        }),
    }
}

#[tauri::command]
#[specta::specta]
pub async fn start_ollama_server() -> Result<OllamaStatus, String> {
    if let Ok(models) = probe_ollama_models().await {
        return Ok(OllamaStatus {
            installed: true,
            running: true,
            binary_path: find_ollama_binary().map(|p| p.to_string_lossy().to_string()),
            models,
        });
    }

    let binary = find_ollama_binary().ok_or_else(|| {
        "Ollama is not installed on this computer. Please install it from ollama.com/download."
            .to_string()
    })?;

    let mut cmd = Command::new(&binary);
    cmd.arg("serve")
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        const DETACHED_PROCESS: u32 = 0x0000_0008;
        cmd.creation_flags(CREATE_NO_WINDOW | DETACHED_PROCESS);
    }

    cmd.spawn()
        .map_err(|e| format!("Failed to start Ollama server: {e}"))?;

    for _ in 0..16 {
        tokio::time::sleep(Duration::from_millis(500)).await;
        if let Ok(models) = probe_ollama_models().await {
            return Ok(OllamaStatus {
                installed: true,
                running: true,
                binary_path: Some(binary.to_string_lossy().to_string()),
                models,
            });
        }
    }

    Err("Ollama started, but did not respond on localhost:11434 yet. Try Refresh in a few seconds.".to_string())
}

#[tauri::command]
#[specta::specta]
pub async fn pull_ollama_model(app: AppHandle, model: String) -> Result<String, String> {
    let trimmed = model.trim().to_string();
    if !is_valid_ollama_model(&trimmed) {
        return Err("Invalid Ollama model name.".to_string());
    }

    if probe_ollama_models().await.is_err() {
        return Err("Ollama server is not running. Start Ollama first.".to_string());
    }

    let client = reqwest::Client::builder()
        .no_proxy()
        .connect_timeout(Duration::from_secs(5))
        .build()
        .map_err(|e| format!("Failed to create HTTP client: {e}"))?;

    let resp = client
        .post(format!("{OLLAMA_API_BASE}/api/pull"))
        .json(&serde_json::json!({ "model": trimmed, "stream": true }))
        .send()
        .await
        .map_err(|e| format!("Failed to connect to Ollama: {e}"))?;

    if !resp.status().is_success() {
        return Err(format!("Ollama rejected pull request (HTTP {}).", resp.status().as_u16()));
    }

    let mut stream = resp.bytes_stream();
    let mut buffer = String::new();

    while let Some(chunk_result) = stream.next().await {
        let bytes = chunk_result.map_err(|e| format!("Download interrupted: {e}"))?;
        buffer.push_str(&String::from_utf8_lossy(&bytes));

        while let Some(nl) = buffer.find('\n') {
            let line = buffer[..nl].trim().to_string();
            buffer.drain(..=nl);
            if line.is_empty() {
                continue;
            }
            if let Ok(chunk) = serde_json::from_str::<PullChunk>(&line) {
                if let Some(err) = chunk.error {
                    return Err(format!("Ollama pull failed: {err}"));
                }
                let completed = chunk.completed.unwrap_or(0);
                let total = chunk.total.unwrap_or(0);
                let percentage = if total > 0 {
                    (completed as f64 / total as f64 * 100.0).min(100.0)
                } else if chunk.status == "success" {
                    100.0
                } else {
                    0.0
                };
                let _ = app.emit(
                    "ollama-pull-progress",
                    OllamaPullProgress {
                        model: trimmed.clone(),
                        status: chunk.status,
                        completed,
                        total,
                        percentage,
                    },
                );
            }
        }
    }

    Ok(trimmed)
}
