//! Developer-focused transcription formatting (Wispr Flow-style, 100% offline).
//!
//! Handles:
//! 1. **Syntax Awareness** — converts explicit spoken syntax tokens (`arrow function`,
//!    `triple equals`, `double colon`, `open paren`/`close paren`, etc.).
//! 2. **File Name Recognition** — turns spoken filenames (`index dot tsx`,
//!    `package dot json`, `dot env`, `cargo dot toml`, `readme dot md`) into exact paths.
//! 3. **Code Formatting** — preserves inline backtick `` `...` `` spans and fenced
//!    ```` ```...``` ```` blocks untouched across every pass.
//! 4. **CamelCase / PascalCase Recognition** — converts `camel case get user id` →
//!    `getUserId` and `pascal case user card` → `UserCard`.
//! 5. **Snake_case / Kebab-case Recognition** — converts `snake case max retry count` →
//!    `max_retry_count`, `screaming snake case api key` → `API_KEY`, and
//!    `kebab case my component` → `my-component`.
//! 6. **CLI Commands** — normalizes spoken terminal commands and flags (`git commit dash m`
//!    → `git commit -m`, `cargo build dash dash release` → `cargo build --release`).
//! 7. **Technical Vocabulary** — applies canonical casing for common programming terms
//!    (`typescript` → `TypeScript`, `github` → `GitHub`, `postgresql` → `PostgreSQL`, etc.).

use once_cell::sync::Lazy;
use regex::{Captures, Regex};

/// Splits text into alternating plain-text and preserved code segments
/// (fenced ```` ```...``` ```` blocks and inline `` `...` `` spans) so formatting
/// passes never corrupt existing code.
fn transform_outside_code<F>(text: &str, mut transform: F) -> String
where
    F: FnMut(&str) -> String,
{
    static CODE_SPAN: Lazy<Regex> = Lazy::new(|| Regex::new(r"```[\s\S]*?```|`[^`\n]+`").unwrap());

    let mut out = String::with_capacity(text.len());
    let mut last = 0;
    for m in CODE_SPAN.find_iter(text) {
        if m.start() > last {
            out.push_str(&transform(&text[last..m.start()]));
        }
        out.push_str(m.as_str());
        last = m.end();
    }
    if last < text.len() {
        out.push_str(&transform(&text[last..]));
    }
    out
}

/// Converts spoken words to a camelCase / PascalCase / snake_case /
/// SCREAMING_SNAKE_CASE / kebab-case identifier.
fn format_identifier(mode: &str, words: &str) -> String {
    let parts: Vec<String> = words
        .split_whitespace()
        .map(|w| {
            w.trim_matches(|c: char| !c.is_alphanumeric())
                .to_lowercase()
        })
        .filter(|w| !w.is_empty())
        .collect();

    if parts.is_empty() {
        return words.to_string();
    }

    match mode {
        "camel" => {
            let mut result = parts[0].clone();
            for part in &parts[1..] {
                result.push_str(&capitalize(part));
            }
            result
        }
        "pascal" => parts.iter().map(|p| capitalize(p)).collect(),
        "snake" => parts.join("_"),
        "screaming_snake" => parts
            .iter()
            .map(|p| p.to_uppercase())
            .collect::<Vec<_>>()
            .join("_"),
        "kebab" => parts.join("-"),
        _ => words.to_string(),
    }
}

fn capitalize(s: &str) -> String {
    let mut chars = s.chars();
    match chars.next() {
        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
        None => String::new(),
    }
}

/// 4 & 5. Naming conventions: camelCase, PascalCase, snake_case, SCREAMING_SNAKE_CASE, kebab-case.
fn apply_naming_conventions(text: &str) -> String {
    // Capture 2 to 5 identifier words after the spoken mode phrase (stops at punctuation).
    static NAMING_RE: Lazy<Regex> = Lazy::new(|| {
        Regex::new(
            r"(?i)\b(screaming\s+snake\s+case|camel\s+case|pascal\s+case|snake\s+case|kebab\s+case)\s+([a-z0-9]+(?:\s+[a-z0-9]+){1,4})",
        )
        .unwrap()
    });

    NAMING_RE
        .replace_all(text, |caps: &Captures| {
            let raw_mode = caps[1].to_lowercase();
            let mode = if raw_mode.starts_with("screaming") {
                "screaming_snake"
            } else if raw_mode.starts_with("camel") {
                "camel"
            } else if raw_mode.starts_with("pascal") {
                "pascal"
            } else if raw_mode.starts_with("snake") {
                "snake"
            } else {
                "kebab"
            };
            format_identifier(mode, &caps[2])
        })
        .to_string()
}

/// Common canonical filename capitalization (e.g. `cargo.toml` → `Cargo.toml`).
fn canonical_filename(name: &str, ext: &str) -> String {
    let lower_name = name.to_lowercase();
    let lower_ext = ext.to_lowercase();
    match (lower_name.as_str(), lower_ext.as_str()) {
        ("readme", "md") => "README.md".to_string(),
        ("changelog", "md") => "CHANGELOG.md".to_string(),
        ("license", "md") => "LICENSE.md".to_string(),
        ("agents", "md") => "AGENTS.md".to_string(),
        ("cargo", "toml") => "Cargo.toml".to_string(),
        ("cargo", "lock") => "Cargo.lock".to_string(),
        ("build", "rs") => "build.rs".to_string(),
        ("dockerfile", "") => "Dockerfile".to_string(),
        _ => format!("{lower_name}.{lower_ext}"),
    }
}

/// 2. File Name Recognition (`index dot tsx` → `index.tsx`, `dot env` → `.env`).
fn apply_file_name_recognition(text: &str) -> String {
    static DOTFILE_RE: Lazy<Regex> = Lazy::new(|| {
        Regex::new(
            r"(?i)\bdot\s+(env(?:\.local|\.example|\.production)?|gitignore|gitattributes|dockerignore|editorconfig|prettierrc|eslintrc|npmrc|nvmrc|bashrc|zshrc|htaccess)\b",
        )
        .unwrap()
    });
    static FILENAME_RE: Lazy<Regex> = Lazy::new(|| {
        Regex::new(
            r"(?i)\b([a-z][a-z0-9_-]*)\s+dot\s+(tsx|jsx|ts|js|mjs|cjs|rs|py|go|java|kt|swift|rb|php|cs|cpp|c|h|hpp|json|toml|ya?ml|xml|html|css|scss|sass|md|txt|sql|sh|bash|ps1|bat|env|lock|svg|png|jpe?g|webp|wasm|gguf|csv|log|ini|cfg|conf)\b",
        )
        .unwrap()
    });

    let after_dotfiles = DOTFILE_RE
        .replace_all(text, |caps: &Captures| {
            format!(".{}", caps[1].to_lowercase())
        })
        .to_string();

    FILENAME_RE
        .replace_all(&after_dotfiles, |caps: &Captures| {
            canonical_filename(&caps[1], &caps[2])
        })
        .to_string()
}

/// 6. CLI Commands & flags (`git commit dash m` → `git commit -m`,
/// `cargo build dash dash release` → `cargo build --release`).
fn apply_cli_commands(text: &str) -> String {
    static CLI_PREFIX_RE: Lazy<Regex> = Lazy::new(|| {
        Regex::new(
            r"(?i)\b(git|npm|npx|pnpm|yarn|bun|cargo|rustc|rustup|docker|kubectl|pip|python|python3|node|curl|wget|cd|ls|rm|cp|mv|mkdir|cat|grep|rg|winget|brew|apt|sudo|ssh|scp|chmod|chown|tauri)\s+",
        )
        .unwrap()
    });
    static LONG_FLAG_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"(?i)\bdash\s+dash\s+([a-z][a-z0-9-]*)\b").unwrap());
    static SHORT_FLAG_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"(?i)\bdash\s+([a-zA-Z])\b").unwrap());
    static KNOWN_CLI_COMPOUND_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"(?i)\b(no\s+bundle|dry\s+run|save\s+dev)\b").unwrap());

    let mut result = text.to_string();

    // Only rewrite `dash dash <flag>` / `dash <char>` when a CLI command cue is present.
    if CLI_PREFIX_RE.is_match(&result) {
        result = LONG_FLAG_RE
            .replace_all(&result, |caps: &Captures| {
                format!("--{}", caps[1].to_lowercase())
            })
            .to_string();

        result = SHORT_FLAG_RE
            .replace_all(&result, |caps: &Captures| format!("-{}", &caps[1]))
            .to_string();

        result = KNOWN_CLI_COMPOUND_RE
            .replace_all(&result, |caps: &Captures| {
                caps[1].to_lowercase().replace(' ', "-")
            })
            .to_string();

        // Normalize leading capitalization of recognized CLI command when it opens the utterance.
        static LEADING_CLI_RE: Lazy<Regex> = Lazy::new(|| {
            Regex::new(
                r"^(Git|Npm|Npx|Pnpm|Yarn|Bun|Cargo|Rustc|Rustup|Docker|Kubectl|Pip|Python|Python3|Node|Curl|Wget|Cd|Ls|Rm|Cp|Mv|Mkdir|Cat|Grep|Rg|Winget|Brew|Apt|Sudo|Ssh|Scp|Chmod|Chown)(\s+)",
            )
            .unwrap()
        });
        result = LEADING_CLI_RE
            .replace(&result, |caps: &Captures| {
                format!("{}{}", caps[1].to_lowercase(), &caps[2])
            })
            .to_string();
    }

    result
}

/// 1. Syntax Awareness — converts explicit spoken programming operators/delimiters.
fn apply_syntax_awareness(text: &str) -> String {
    let mut result = text.to_string();

    static SYNTAX_RULES: Lazy<Vec<(Regex, &'static str)>> = Lazy::new(|| {
        vec![
            (Regex::new(r"(?i)\bstrict\s+not\s+equals\b").unwrap(), "!=="),
            (Regex::new(r"(?i)\btriple\s+equals\b").unwrap(), "==="),
            (Regex::new(r"(?i)\bdouble\s+equals\b").unwrap(), "=="),
            (Regex::new(r"(?i)\bnot\s+equals\b").unwrap(), "!="),
            (Regex::new(r"(?i)\barrow\s+function\b").unwrap(), "=>"),
            (Regex::new(r"(?i)\bdouble\s+colon\b").unwrap(), "::"),
            (Regex::new(r"(?i)\bpipe\s+operator\b").unwrap(), "|>"),
            (Regex::new(r"(?i)\bopen\s+paren(?:thesis)?\b").unwrap(), "("),
            (
                Regex::new(r"(?i)\bclose\s+paren(?:thesis)?\b").unwrap(),
                ")",
            ),
            (Regex::new(r"(?i)\bopen\s+bracket\b").unwrap(), "["),
            (Regex::new(r"(?i)\bclose\s+bracket\b").unwrap(), "]"),
            (Regex::new(r"(?i)\bopen\s+brace\b").unwrap(), "{"),
            (Regex::new(r"(?i)\bclose\s+brace\b").unwrap(), "}"),
        ]
    });

    for (re, replacement) in SYNTAX_RULES.iter() {
        result = re.replace_all(&result, *replacement).to_string();
    }

    // Tighten spacing immediately inside brackets/parens/braces introduced above.
    static TIGHTEN_OPEN: Lazy<Regex> = Lazy::new(|| Regex::new(r"([(\[{])\s+").unwrap());
    static TIGHTEN_CLOSE: Lazy<Regex> = Lazy::new(|| Regex::new(r"\s+([)\]}])").unwrap());
    result = TIGHTEN_OPEN.replace_all(&result, "$1").to_string();
    result = TIGHTEN_CLOSE.replace_all(&result, "$1").to_string();

    result
}

/// 7. Technical Vocabulary — canonical casing/spelling for programming terms.
fn apply_technical_vocabulary(text: &str) -> String {
    static VOCAB_RULES: Lazy<Vec<(Regex, &'static str)>> = Lazy::new(|| {
        vec![
            (Regex::new(r"(?i)\bjava\s*script\b").unwrap(), "JavaScript"),
            (Regex::new(r"(?i)\btype\s*script\b").unwrap(), "TypeScript"),
            (
                Regex::new(r"(?i)\bnext\s*(?:\.?\s*js)\b").unwrap(),
                "Next.js",
            ),
            (
                Regex::new(r"(?i)\bnode\s*(?:\.?\s*js)\b").unwrap(),
                "Node.js",
            ),
            (
                Regex::new(r"(?i)\btailwind\s+css\b").unwrap(),
                "Tailwind CSS",
            ),
            (Regex::new(r"(?i)\bgit\s*hub\b").unwrap(), "GitHub"),
            (Regex::new(r"(?i)\bgit\s*lab\b").unwrap(), "GitLab"),
            (Regex::new(r"(?i)\bpostgre\s*sql\b").unwrap(), "PostgreSQL"),
            (Regex::new(r"(?i)\bmongo\s*db\b").unwrap(), "MongoDB"),
            (Regex::new(r"(?i)\bgraph\s*ql\b").unwrap(), "GraphQL"),
            (Regex::new(r"(?i)\bfast\s*api\b").unwrap(), "FastAPI"),
            (
                Regex::new(r"(?i)\bvs\s+code\b|\bvscode\b").unwrap(),
                "VS Code",
            ),
            (Regex::new(r"(?i)\bdev\s*ops\b").unwrap(), "DevOps"),
            (Regex::new(r"(?i)\bkubernetes\b").unwrap(), "Kubernetes"),
            (Regex::new(r"(?i)\bdockerfile\b").unwrap(), "Dockerfile"),
            (Regex::new(r"(?i)\bo\s*auth\b").unwrap(), "OAuth"),
            (Regex::new(r"(?i)\bci\s*/?\s*cd\b").unwrap(), "CI/CD"),
            (Regex::new(r"(?i)\brest\s+api\b").unwrap(), "REST API"),
            (Regex::new(r"(?i)\bhttps\b").unwrap(), "HTTPS"),
            (Regex::new(r"(?i)\bhttp\b").unwrap(), "HTTP"),
            (Regex::new(r"(?i)\bjson\b").unwrap(), "JSON"),
            (Regex::new(r"(?i)\byaml\b").unwrap(), "YAML"),
            (Regex::new(r"(?i)\bhtml\b").unwrap(), "HTML"),
            (Regex::new(r"(?i)\bcss\b").unwrap(), "CSS"),
            (Regex::new(r"(?i)\bsql\b").unwrap(), "SQL"),
            (Regex::new(r"(?i)\bapi\b").unwrap(), "API"),
            (Regex::new(r"(?i)\bsdk\b").unwrap(), "SDK"),
            (Regex::new(r"(?i)\bcli\b").unwrap(), "CLI"),
            (Regex::new(r"(?i)\bide\b").unwrap(), "IDE"),
            (Regex::new(r"(?i)\burl\b").unwrap(), "URL"),
            (Regex::new(r"(?i)\buuid\b").unwrap(), "UUID"),
            (Regex::new(r"(?i)\bjwt\b").unwrap(), "JWT"),
            (Regex::new(r"(?i)\bvulkan\b").unwrap(), "Vulkan"),
            (Regex::new(r"(?i)\bcuda\b").unwrap(), "CUDA"),
        ]
    });

    // Skip vocabulary casing inside filenames/extensions like `package.json` or `app.css`.
    static TOKEN_SPLIT: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"([a-zA-Z0-9_.-]+\.[a-zA-Z0-9]+|\.[a-zA-Z0-9_-]+)").unwrap());

    let mut out = String::with_capacity(text.len());
    let mut last = 0;
    for m in TOKEN_SPLIT.find_iter(text) {
        if m.start() > last {
            let mut chunk = text[last..m.start()].to_string();
            for (re, replacement) in VOCAB_RULES.iter() {
                chunk = re.replace_all(&chunk, *replacement).to_string();
            }
            out.push_str(&chunk);
        }
        out.push_str(m.as_str());
        last = m.end();
    }
    if last < text.len() {
        let mut chunk = text[last..].to_string();
        for (re, replacement) in VOCAB_RULES.iter() {
            chunk = re.replace_all(&chunk, *replacement).to_string();
        }
        out.push_str(&chunk);
    }

    out
}

/// Applies all Developer Mode formatting passes while preserving inline/fenced code blocks.
pub fn format_developer_text(text: &str) -> String {
    if text.trim().is_empty() {
        return text.to_string();
    }

    transform_outside_code(text, |segment| {
        let s = apply_naming_conventions(segment);
        let s = apply_file_name_recognition(&s);
        let s = apply_cli_commands(&s);
        let s = apply_syntax_awareness(&s);
        apply_technical_vocabulary(&s)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_syntax_awareness() {
        assert_eq!(
            format_developer_text("use triple equals and arrow function"),
            "use === and =>"
        );
        assert_eq!(
            format_developer_text("check strict not equals or double colon"),
            "check !== or ::"
        );
        assert_eq!(format_developer_text("open paren x close paren"), "(x)");
    }

    #[test]
    fn test_file_name_recognition() {
        assert_eq!(
            format_developer_text("Edit index dot tsx and package dot json"),
            "Edit index.tsx and package.json"
        );
        assert_eq!(
            format_developer_text("Check readme dot md and cargo dot toml"),
            "Check README.md and Cargo.toml"
        );
        assert_eq!(
            format_developer_text("Update dot env and dot gitignore"),
            "Update .env and .gitignore"
        );
    }

    #[test]
    fn test_code_formatting_preserved() {
        let input = "Keep `camel case stay raw` and `index dot tsx` unchanged, edit main dot rs.";
        assert_eq!(
            format_developer_text(input),
            "Keep `camel case stay raw` and `index dot tsx` unchanged, edit main.rs."
        );
    }

    #[test]
    fn test_camel_and_pascal_case() {
        assert_eq!(
            format_developer_text("create camel case get user by id"),
            "create getUserById"
        );
        assert_eq!(
            format_developer_text("render pascal case user profile card"),
            "render UserProfileCard"
        );
    }

    #[test]
    fn test_snake_screaming_and_kebab_case() {
        assert_eq!(
            format_developer_text("set snake case max retry count"),
            "set max_retry_count"
        );
        assert_eq!(
            format_developer_text("export screaming snake case api key"),
            "export API_KEY"
        );
        assert_eq!(
            format_developer_text("style kebab case primary action button"),
            "style primary-action-button"
        );
    }

    #[test]
    fn test_cli_commands() {
        assert_eq!(format_developer_text("Git commit dash m"), "git commit -m");
        assert_eq!(
            format_developer_text("Cargo build dash dash release"),
            "cargo build --release"
        );
        assert_eq!(
            format_developer_text("Bun run tauri build dash dash no bundle"),
            "bun run tauri build --no-bundle"
        );
    }

    #[test]
    fn test_technical_vocabulary() {
        assert_eq!(
            format_developer_text("build a typescript next js api with postgresql on github"),
            "build a TypeScript Next.js API with PostgreSQL on GitHub"
        );
        assert_eq!(
            format_developer_text("open vs code and check json and yaml"),
            "open VS Code and check JSON and YAML"
        );
    }
}
