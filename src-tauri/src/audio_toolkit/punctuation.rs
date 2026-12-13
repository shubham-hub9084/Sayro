//! Voice Punctuation Commands (Wispr Flow / Apple Dictation-style, 100% offline).
//!
//! Converts spoken punctuation and symbol names into real characters with proper
//! spacing, quote pairing, and sentence-initial capitalization:
//!
//! - Sentence / pause: `full stop` / `period` (`.`), `question mark` (`?`),
//!   `exclamation mark` / `exclamation point` (`!`), `comma` (`,`),
//!   `semicolon` (`;`), `colon` (`:`), `ellipsis` / `dot dot dot` (`...`)
//! - Quotes / inverted commas: `open`/`close` `quotation mark`, `quote`,
//!   `double quote`, `inverted comma`, `single quote`, `single inverted comma`,
//!   `apostrophe` (`'`), plus smart pairing for bare `quotation mark` / `inverted comma`
//! - Brackets: `open`/`close` `parenthesis` / `parentheses` / `paren` (`()`),
//!   `square bracket` / `bracket` (`[]`), `curly brace` / `brace` (`{}`),
//!   `angle bracket` (`<>`)
//! - Symbols & formatting: `forward slash` / `slash` (`/`), `backslash` (`\`),
//!   `hyphen` (`-`), `em dash` (`—`), `en dash` (`–`), `underscore` (`_`),
//!   `ampersand` (`&`), `at sign` (`@`), `hash sign` / `hashtag` (`#`),
//!   `percent sign` (`%`), `dollar sign` (`$`), `euro sign` (`€`),
//!   `rupee sign` (`₹`), `asterisk` (`*`), `tilde` (`~`), `caret` (`^`),
//!   `pipe symbol` / `vertical bar` (`|`), `plus sign` (`+`), `equals sign` (`=`),
//!   `less than sign` (`<`), `greater than sign` (`>`), `new line` (`\n`),
//!   `new paragraph` (`\n\n`)
//! - Safe `dot` handling: converts domain names like `google dot com` → `google.com`
//!   without mangling ordinary prose like `"a red dot on the screen"`.
//!
//! Inline `` `...` `` spans and fenced ```` ```...``` ```` blocks are preserved untouched.

use once_cell::sync::Lazy;
use regex::{Captures, Regex};

/// Splits text into plain text and preserved code segments (fenced/inline backticks).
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

/// Ordered multi-word / explicit punctuation rules (longest phrases first so
/// `open inverted comma` matches before `inverted comma`, `new paragraph` before
/// `new line`, etc.).
static PUNCTUATION_RULES: Lazy<Vec<(Regex, &'static str)>> = Lazy::new(|| {
    vec![
        // Formatting / line breaks
        (Regex::new(r"(?i)\bnew\s+paragraph\b").unwrap(), "\n\n"),
        (Regex::new(r"(?i)\b(?:new\s+line|newline)\b").unwrap(), "\n"),
        // Ellipsis
        (
            Regex::new(r"(?i)\b(?:dot\s+dot\s+dot|ellipsis)\b").unwrap(),
            "...",
        ),
        // Explicit open / close double quotes & inverted commas
        (
            Regex::new(
                r"(?i)\b(?:open(?:ing)?|begin|start)\s+(?:double\s+)?(?:quotation\s+marks?|speech\s+marks?|quotes?|inverted\s+commas?)\b",
            )
            .unwrap(),
            "\u{0001}OPEN_DQ\u{0001}",
        ),
        (
            Regex::new(
                r"(?i)\b(?:clos(?:e|ing)|end)\s+(?:double\s+)?(?:quotation\s+marks?|speech\s+marks?|quotes?|inverted\s+commas?)\b",
            )
            .unwrap(),
            "\u{0001}CLOSE_DQ\u{0001}",
        ),
        // Explicit open / close single quotes & inverted commas
        (
            Regex::new(r"(?i)\b(?:open(?:ing)?|begin|start)\s+single\s+(?:quotes?|inverted\s+commas?)\b")
                .unwrap(),
            "\u{0001}OPEN_SQ\u{0001}",
        ),
        (
            Regex::new(r"(?i)\b(?:clos(?:e|ing)|end)\s+single\s+(?:quotes?|inverted\s+commas?)\b").unwrap(),
            "\u{0001}CLOSE_SQ\u{0001}",
        ),
        // Bare paired quotes / inverted commas (auto-paired open/close in post-pass)
        (
            Regex::new(r"(?i)\b(?:double\s+inverted\s+commas?|double\s+quotes?|quotation\s+marks?|speech\s+marks?|inverted\s+commas?)\b")
                .unwrap(),
            "\u{0001}PAIR_DQ\u{0001}",
        ),
        (
            Regex::new(r"(?i)\b(?:single\s+inverted\s+commas?|single\s+quotes?)\b").unwrap(),
            "\u{0001}PAIR_SQ\u{0001}",
        ),
        (Regex::new(r"(?i)\bapostrophe\b").unwrap(), "'"),
        // Explicit open / close Parentheses, Brackets, Braces, Angle Brackets
        (
            Regex::new(
                r"(?i)\b(?:open(?:ing)?|left|start|begin)\s+(?:round\s+brackets?|curved\s+brackets?|parenthes(?:is|es)|paren\s*thesis|parens?)\b",
            )
            .unwrap(),
            "\u{0001}OPEN_PAREN\u{0001}",
        ),
        (
            Regex::new(
                r"(?i)\b(?:clos(?:e|ing)|right|end)\s+(?:round\s+brackets?|curved\s+brackets?|parenthes(?:is|es)|paren\s*thesis|parens?)\b",
            )
            .unwrap(),
            "\u{0001}CLOSE_PAREN\u{0001}",
        ),
        (
            Regex::new(
                r"(?i)\b(?:open(?:ing)?|left|start|begin)\s+(?:curly\s+(?:braces?|brackets?)|braces?)\b",
            )
            .unwrap(),
            "\u{0001}OPEN_BRACE\u{0001}",
        ),
        (
            Regex::new(
                r"(?i)\b(?:clos(?:e|ing)|right|end)\s+(?:curly\s+(?:braces?|brackets?)|braces?)\b",
            )
            .unwrap(),
            "\u{0001}CLOSE_BRACE\u{0001}",
        ),
        (
            Regex::new(
                r"(?i)\b(?:open(?:ing)?|left|start|begin)\s+(?:square\s+)?brackets?\b",
            )
            .unwrap(),
            "\u{0001}OPEN_BRACKET\u{0001}",
        ),
        (
            Regex::new(r"(?i)\b(?:clos(?:e|ing)|right|end)\s+(?:square\s+)?brackets?\b").unwrap(),
            "\u{0001}CLOSE_BRACKET\u{0001}",
        ),
        (
            Regex::new(r"(?i)\b(?:open(?:ing)?|left|start|begin)\s+angle\s+brackets?\b").unwrap(),
            "<",
        ),
        (
            Regex::new(r"(?i)\b(?:clos(?:e|ing)|right|end)\s+angle\s+brackets?\b").unwrap(),
            ">",
        ),
        // Bare paired Parentheses / Braces / Brackets (when user just says "parenthesis" or "bracket")
        (
            Regex::new(r"(?i)\b(?:round\s+brackets?|curved\s+brackets?|parenthes(?:is|es)|paren\s*thesis|parens?)\b")
                .unwrap(),
            "\u{0001}PAIR_PAREN\u{0001}",
        ),
        (
            Regex::new(r"(?i)\b(?:curly\s+(?:braces?|brackets?)|braces?)\b").unwrap(),
            "\u{0001}PAIR_BRACE\u{0001}",
        ),
        (
            Regex::new(r"(?i)\b(?:square\s+brackets?|brackets?)\b").unwrap(),
            "\u{0001}PAIR_BRACKET\u{0001}",
        ),
        // Sentence-ending & pause punctuation
        (
            Regex::new(r"(?i)\bexclamation\s+(?:mark|point)\b").unwrap(),
            "!",
        ),
        (Regex::new(r"(?i)\bquestion\s+mark\b").unwrap(), "?"),
        (Regex::new(r"(?i)\bfull\s+stop\b").unwrap(), "."),
        (Regex::new(r"(?i)\bperiod\b").unwrap(), "."),
        (Regex::new(r"(?i)\b(?:semi\s*colon)\b").unwrap(), ";"),
        (Regex::new(r"(?i)\bcolon\b").unwrap(), ":"),
        (Regex::new(r"(?i)\bcomma\b").unwrap(), ","),
        // Slashes, dashes & symbols
        (Regex::new(r"(?i)\bforward\s+slash\b").unwrap(), "/"),
        (Regex::new(r"(?i)\bback\s*slash\b").unwrap(), "\\"),
        (Regex::new(r"(?i)\bslash\b").unwrap(), "/"),
        (Regex::new(r"(?i)\bem\s+dash\b").unwrap(), "—"),
        (Regex::new(r"(?i)\ben\s+dash\b").unwrap(), "–"),
        (Regex::new(r"(?i)\bhyphen\b").unwrap(), "\u{0001}HYPHEN\u{0001}"),
        (Regex::new(r"(?i)\bunderscore\b").unwrap(), "_"),
        (Regex::new(r"(?i)\bampersand\b").unwrap(), "&"),
        (Regex::new(r"(?i)\bat\s+(?:sign|symbol)\b").unwrap(), "@"),
        (
            Regex::new(r"(?i)\b(?:hash\s+(?:sign|symbol)|hashtag)\b").unwrap(),
            "#",
        ),
        (
            Regex::new(r"(?i)\bpercent(?:age)?\s+sign\b").unwrap(),
            "%",
        ),
        (Regex::new(r"(?i)\bdollar\s+sign\b").unwrap(), "$"),
        (Regex::new(r"(?i)\beuro\s+sign\b").unwrap(), "€"),
        (Regex::new(r"(?i)\brupee\s+sign\b").unwrap(), "₹"),
        (Regex::new(r"(?i)\b(?:asterisk|star\s+sign)\b").unwrap(), "*"),
        (Regex::new(r"(?i)\btilde\b").unwrap(), "~"),
        (Regex::new(r"(?i)\bcaret\b").unwrap(), "^"),
        (
            Regex::new(r"(?i)\b(?:pipe\s+symbol|vertical\s+bar)\b").unwrap(),
            "|",
        ),
        (Regex::new(r"(?i)\bplus\s+sign\b").unwrap(), "+"),
        (Regex::new(r"(?i)\bequals?\s+sign\b").unwrap(), "="),
        (Regex::new(r"(?i)\bless\s+than\s+sign\b").unwrap(), "<"),
        (Regex::new(r"(?i)\bgreater\s+than\s+sign\b").unwrap(), ">"),
    ]
});

/// Safe domain-name dot recognition (`google dot com` → `google.com`,
/// `docs dot rs` → `docs.rs`) without converting normal prose `"a red dot"`.
static DOMAIN_DOT_RE: Lazy<Regex> = Lazy::new(|| {
    Regex::new(
        r"(?i)\b([a-z0-9][a-z0-9-]*)\s+dot\s+(com|org|net|io|dev|ai|app|co|in|uk|gov|edu|me|xyz|tech|gg)\b",
    )
    .unwrap()
});

/// Resolves quote and bracket sentinel tokens into properly spaced opening/closing pairs.
fn resolve_quotes(text: &str) -> String {
    let mut s = text.to_string();

    // Alternate bare paired tokens: 1st opens, 2nd closes, etc.
    for (token, open_tok, close_tok) in [
        (
            "\u{0001}PAIR_DQ\u{0001}",
            "\u{0001}OPEN_DQ\u{0001}",
            "\u{0001}CLOSE_DQ\u{0001}",
        ),
        (
            "\u{0001}PAIR_SQ\u{0001}",
            "\u{0001}OPEN_SQ\u{0001}",
            "\u{0001}CLOSE_SQ\u{0001}",
        ),
        (
            "\u{0001}PAIR_PAREN\u{0001}",
            "\u{0001}OPEN_PAREN\u{0001}",
            "\u{0001}CLOSE_PAREN\u{0001}",
        ),
        (
            "\u{0001}PAIR_BRACKET\u{0001}",
            "\u{0001}OPEN_BRACKET\u{0001}",
            "\u{0001}CLOSE_BRACKET\u{0001}",
        ),
        (
            "\u{0001}PAIR_BRACE\u{0001}",
            "\u{0001}OPEN_BRACE\u{0001}",
            "\u{0001}CLOSE_BRACE\u{0001}",
        ),
    ] {
        let mut is_open = true;
        while let Some(pos) = s.find(token) {
            let replacement = if is_open { open_tok } else { close_tok };
            s.replace_range(pos..pos + token.len(), replacement);
            is_open = !is_open;
        }
    }

    static OPEN_DQ_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\u{0001}OPEN_DQ\u{0001}\\s*").unwrap());
    static CLOSE_DQ_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\\s*\u{0001}CLOSE_DQ\u{0001}").unwrap());
    static OPEN_SQ_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\u{0001}OPEN_SQ\u{0001}\\s*").unwrap());
    static CLOSE_SQ_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\\s*\u{0001}CLOSE_SQ\u{0001}").unwrap());
    static OPEN_PAREN_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\u{0001}OPEN_PAREN\u{0001}\\s*").unwrap());
    static CLOSE_PAREN_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\\s*\u{0001}CLOSE_PAREN\u{0001}").unwrap());
    static OPEN_BRACKET_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\u{0001}OPEN_BRACKET\u{0001}\\s*").unwrap());
    static CLOSE_BRACKET_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\\s*\u{0001}CLOSE_BRACKET\u{0001}").unwrap());
    static OPEN_BRACE_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\u{0001}OPEN_BRACE\u{0001}\\s*").unwrap());
    static CLOSE_BRACE_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\\s*\u{0001}CLOSE_BRACE\u{0001}").unwrap());
    static HYPHEN_RE: Lazy<Regex> =
        Lazy::new(|| Regex::new("\\s*\u{0001}HYPHEN\u{0001}\\s*").unwrap());

    s = OPEN_DQ_RE.replace_all(&s, "\"").to_string();
    s = CLOSE_DQ_RE.replace_all(&s, "\"").to_string();
    s = OPEN_SQ_RE.replace_all(&s, "'").to_string();
    s = CLOSE_SQ_RE.replace_all(&s, "'").to_string();
    s = OPEN_PAREN_RE.replace_all(&s, "(").to_string();
    s = CLOSE_PAREN_RE.replace_all(&s, ")").to_string();
    s = OPEN_BRACKET_RE.replace_all(&s, "[").to_string();
    s = CLOSE_BRACKET_RE.replace_all(&s, "]").to_string();
    s = OPEN_BRACE_RE.replace_all(&s, "{").to_string();
    s = CLOSE_BRACE_RE.replace_all(&s, "}").to_string();
    s = HYPHEN_RE.replace_all(&s, "-").to_string();

    s
}

/// Fixes duplicated TLDs emitted when ASR transcribes `"hr dot com"` as `"hr.com com"`.
static DUP_TLD_RE: Lazy<Regex> = Lazy::new(|| {
    Regex::new(
        r"(?i)\b([a-z0-9][a-z0-9-]*\.(com|org|net|io|dev|ai|app|co|in|uk|gov|edu|me|xyz|tech|gg))\s+([a-z]+)\b",
    )
    .unwrap()
});

fn dedupe_tld(text: &str) -> String {
    DUP_TLD_RE
        .replace_all(text, |caps: &Captures| {
            if caps[2].eq_ignore_ascii_case(&caps[3]) {
                caps[1].to_string()
            } else {
                caps[0].to_string()
            }
        })
        .to_string()
}

/// Cleans spacing around punctuation introduced by voice commands and capitalizes
/// the first letter after sentence-ending punctuation (`.`, `?`, `!`) or blank lines.
fn tidy_punctuation_spacing(text: &str) -> String {
    static SPACE_BEFORE_PUNCT: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"[ \t]+([,.;:!?)\]}])").unwrap());
    static SPACE_AFTER_OPEN: Lazy<Regex> = Lazy::new(|| Regex::new(r"([(\[{])[ \t]+").unwrap());
    static SPACE_AFTER_PUNCT: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"([,.;:!?])([^\s,.;:!?)\]}'\x22\n])").unwrap());
    static SPACE_AROUND_SLASH: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"[ \t]*([/\\])[ \t]*").unwrap());
    static SPACE_AROUND_NEWLINE: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"[ \t]*(\n+)[ \t]*").unwrap());
    static MULTI_SPACE: Lazy<Regex> = Lazy::new(|| Regex::new(r"[ \t]{2,}").unwrap());
    static DUPLICATE_PUNCT: Lazy<Regex> =
        Lazy::new(|| Regex::new(r"([,.;:!?])\s*([,.;:!?])").unwrap());

    let mut s = text.to_string();
    s = SPACE_AROUND_NEWLINE.replace_all(&s, "$1").to_string();
    s = SPACE_BEFORE_PUNCT.replace_all(&s, "$1").to_string();
    s = SPACE_AFTER_OPEN.replace_all(&s, "$1").to_string();
    // Collapse accidental double punctuation like ", ." or "? ?" (preserve "...").
    if !s.contains("...") {
        s = DUPLICATE_PUNCT.replace_all(&s, "$2").to_string();
    }
    s = SPACE_AROUND_SLASH.replace_all(&s, "$1").to_string();
    // Ensure a single space after sentence/clause punctuation before a word
    // (skip decimal numbers / domains like `3.14` or `google.com`).
    s = SPACE_AFTER_PUNCT
        .replace_all(&s, |caps: &Captures| {
            let p = &caps[1];
            let next = &caps[2];
            if p == "." && next.chars().all(|c| c.is_ascii_alphanumeric()) {
                // Likely domain/extension/decimal (handled already); keep tight.
                format!("{p}{next}")
            } else {
                format!("{p} {next}")
            }
        })
        .to_string();
    s = MULTI_SPACE.replace_all(&s, " ").to_string();

    // Capitalize first letter after `. `, `? `, `! `, or `\n\n`.
    // Preserve boundary whitespace around preserved code spans.
    let leading_ws = s.len() - s.trim_start().len();
    let trailing_ws = s.len() - s.trim_end().len();
    let prefix = &s[..leading_ws];
    let suffix = &s[s.len().saturating_sub(trailing_ws)..];
    let body = s.trim();
    if body.is_empty() {
        return s;
    }
    format!("{prefix}{}{suffix}", capitalize_after_sentence_end(body))
}

fn capitalize_after_sentence_end(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut cap_next = false;
    let chars: Vec<char> = text.chars().collect();
    let mut i = 0;

    while i < chars.len() {
        let ch = chars[i];
        if cap_next && ch.is_alphabetic() {
            out.extend(ch.to_uppercase());
            cap_next = false;
            i += 1;
            continue;
        }
        out.push(ch);
        if matches!(ch, '?' | '!') {
            cap_next = true;
        } else if ch == '.' {
            // Only capitalize after `.` followed by whitespace (not inside `google.com` or `3.14`).
            if chars.get(i + 1).is_some_and(|c| c.is_whitespace()) {
                cap_next = true;
            }
        } else if ch == '\n' && chars.get(i + 1) == Some(&'\n') {
            cap_next = true;
        } else if !ch.is_whitespace() && !matches!(ch, '"' | '\'' | '(' | '[') {
            cap_next = false;
        }
        i += 1;
    }

    out
}

/// Applies voice punctuation conversion to plain text while preserving code blocks.
pub fn apply_voice_punctuation(text: &str) -> String {
    if text.trim().is_empty() {
        return text.to_string();
    }

    transform_outside_code(text, |segment| {
        let mut s = dedupe_tld(segment);
        s = DOMAIN_DOT_RE.replace_all(&s, "$1.$2").to_string();
        for (re, replacement) in PUNCTUATION_RULES.iter() {
            s = re.replace_all(&s, *replacement).to_string();
        }
        let s = resolve_quotes(&s);
        tidy_punctuation_spacing(&s)
    })
    .trim()
    .to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sentence_punctuation_and_capitalization() {
        assert_eq!(
            apply_voice_punctuation("Hello comma how are you question mark"),
            "Hello, how are you?"
        );
        assert_eq!(
            apply_voice_punctuation("We did it exclamation mark next step period"),
            "We did it! Next step."
        );
        assert_eq!(
            apply_voice_punctuation("First full stop second"),
            "First. Second"
        );
    }

    #[test]
    fn test_quotes_and_inverted_commas() {
        assert_eq!(
            apply_voice_punctuation("She said quotation mark hello world quotation mark"),
            "She said \"hello world\""
        );
        assert_eq!(
            apply_voice_punctuation("Use open inverted comma yes close inverted comma"),
            "Use \"yes\""
        );
        assert_eq!(
            apply_voice_punctuation("In open single quote ok close single quote"),
            "In 'ok'"
        );
    }

    #[test]
    fn test_parentheses_brackets_and_braces() {
        assert_eq!(
            apply_voice_punctuation("Call open parenthesis x comma y close parenthesis"),
            "Call (x, y)"
        );
        assert_eq!(
            apply_voice_punctuation("Array open square bracket 1 comma 2 close square bracket"),
            "Array [1, 2]"
        );
        assert_eq!(
            apply_voice_punctuation("Object open curly brace a colon 1 close curly brace"),
            "Object {a: 1}"
        );
    }

    #[test]
    fn test_slashes_and_symbols() {
        assert_eq!(
            apply_voice_punctuation("path src forward slash main"),
            "path src/main"
        );
        assert_eq!(
            apply_voice_punctuation("well hyphen known semicolon yes"),
            "well-known; yes"
        );
        assert_eq!(
            apply_voice_punctuation("cost is dollar sign 100 or rupee sign 500"),
            "cost is $ 100 or ₹ 500"
        );
        assert_eq!(apply_voice_punctuation("Wait dot dot dot"), "Wait...");
    }

    #[test]
    fn test_domain_dot_and_prose_safety() {
        assert_eq!(
            apply_voice_punctuation("Visit google dot com"),
            "Visit google.com"
        );
        assert_eq!(
            apply_voice_punctuation("There is a red dot on the screen"),
            "There is a red dot on the screen"
        );
    }

    #[test]
    fn test_newlines_and_code_preservation() {
        assert_eq!(
            apply_voice_punctuation("Line one new line line two"),
            "Line one\nline two"
        );
        assert_eq!(
            apply_voice_punctuation("Keep `question mark comma` untouched comma ok"),
            "Keep `question mark comma` untouched, ok"
        );
    }

    #[test]
    fn test_bare_parenthesis_brackets_and_braces_auto_pair() {
        assert_eq!(
            apply_voice_punctuation("I hope you receive this message parenthesis and"),
            "I hope you receive this message (and"
        );
        assert_eq!(
            apply_voice_punctuation("Call foo parenthesis x comma y parenthesis"),
            "Call foo (x, y)"
        );
        assert_eq!(
            apply_voice_punctuation("Array bracket 1 comma 2 bracket"),
            "Array [1, 2]"
        );
        assert_eq!(
            apply_voice_punctuation("Object curly bracket a colon 1 curly bracket"),
            "Object {a: 1}"
        );
    }

    #[test]
    fn test_dedupes_asr_duplicate_tld() {
        assert_eq!(
            apply_voice_punctuation("I hope you received the mail from hr.com com"),
            "I hope you received the mail from hr.com"
        );
    }
}
