use natural::phonetics::soundex;
use once_cell::sync::Lazy;
use regex::Regex;
use strsim::levenshtein;

/// Builds an n-gram string by cleaning and concatenating words
///
/// Strips punctuation from each word, lowercases, and joins without spaces.
/// This allows matching "Charge B" against "ChargeBee".
fn build_ngram(words: &[&str]) -> String {
    words
        .iter()
        .map(|w| build_match_key(w))
        .collect::<Vec<_>>()
        .concat()
}

fn build_match_key(word: &str) -> String {
    word.chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect()
}

struct CustomWordMatchKey {
    word_index: usize,
    key: String,
}

fn build_custom_word_match_keys(word: &str, word_index: usize) -> Vec<CustomWordMatchKey> {
    let primary_key = build_match_key(word);
    let mut keys = Vec::with_capacity(2);

    // The fallback matcher is intentionally limited to ASCII terms. Its
    // whitespace tokenization and Soundex scoring are not suitable for CJK
    // scripts. Unicode custom words remain available to models that accept
    // them as native decode prompts; they are simply skipped by this fallback.
    if is_supported_fuzzy_key(&primary_key) {
        keys.push(CustomWordMatchKey {
            word_index,
            key: primary_key.clone(),
        });
    }

    if word.contains('&') {
        let expanded_key = build_match_key(&word.replace('&', " and "));
        if is_supported_fuzzy_key(&expanded_key) && expanded_key != primary_key {
            keys.push(CustomWordMatchKey {
                word_index,
                key: expanded_key,
            });
        }
    }

    keys
}

fn is_supported_fuzzy_key(key: &str) -> bool {
    !key.is_empty() && key.chars().all(|c| c.is_ascii_alphanumeric())
}

fn supports_soundex(key: &str) -> bool {
    !key.is_empty() && key.chars().all(|c| c.is_ascii_alphabetic())
}

/// Finds the best matching custom word for a candidate string
///
/// Uses Levenshtein distance and Soundex phonetic matching to find
/// the best match above the given threshold.
///
/// # Arguments
/// * `candidate` - The cleaned/lowercased candidate string to match
/// * `custom_words` - Original custom words (for returning the replacement)
/// * `custom_word_match_keys` - Normalized custom-word keys for comparison
/// * `threshold` - Maximum similarity score to accept
///
/// # Returns
/// The best matching custom word and its score, if any match was found
fn find_best_match<'a>(
    candidate: &str,
    custom_words: &'a [String],
    custom_word_match_keys: &[CustomWordMatchKey],
    threshold: f64,
) -> Option<(&'a String, f64)> {
    if !is_supported_fuzzy_key(candidate) || candidate.chars().count() > 50 {
        return None;
    }

    let mut best_match: Option<&String> = None;
    let mut best_score = f64::MAX;

    for custom_word_key in custom_word_match_keys {
        // Skip if lengths are too different (optimization + prevents over-matching)
        // Use percentage-based check: max 25% length difference (prevents n-grams from
        // matching significantly shorter custom words, e.g., "openaigpt" vs "openai")
        let candidate_len = candidate.chars().count();
        let custom_word_len = custom_word_key.key.chars().count();
        let len_diff = candidate_len.abs_diff(custom_word_len) as f64;
        let max_len = candidate_len.max(custom_word_len) as f64;
        let max_allowed_diff = (max_len * 0.25).max(2.0); // At least 2 chars difference allowed
        if len_diff > max_allowed_diff {
            continue;
        }

        // Calculate Levenshtein distance (normalized by length)
        let levenshtein_dist = levenshtein(candidate, &custom_word_key.key);
        let levenshtein_score = if max_len > 0.0 {
            levenshtein_dist as f64 / max_len
        } else {
            1.0
        };

        // Soundex is an English/ASCII phonetic algorithm. Numeric terms can
        // still use edit distance, but must not receive a phonetic boost.
        let phonetic_match = supports_soundex(candidate)
            && supports_soundex(&custom_word_key.key)
            && soundex(candidate, &custom_word_key.key);

        // Combine scores: favor phonetic matches, but also consider string similarity
        let combined_score = if phonetic_match {
            levenshtein_score * 0.3 // Give significant boost to phonetic matches
        } else {
            levenshtein_score
        };

        // Accept if the score is good enough (configurable threshold)
        if combined_score < threshold && combined_score < best_score {
            best_match = Some(&custom_words[custom_word_key.word_index]);
            best_score = combined_score;
        }
    }

    best_match.map(|m| (m, best_score))
}

/// Applies custom word corrections to transcribed text using fuzzy matching
///
/// This function corrects words in the input text by finding the best matches
/// from a list of custom words using a combination of:
/// - Levenshtein distance for string similarity
/// - Soundex phonetic matching for pronunciation similarity
/// - N-gram matching for multi-word speech artifacts (e.g., "Charge B" -> "ChargeBee")
///
/// # Arguments
/// * `text` - The input text to correct
/// * `custom_words` - List of custom words to match against
/// * `threshold` - Maximum similarity score to accept (0.0 = exact match, 1.0 = any match)
///
/// # Returns
/// The corrected text with custom words applied
pub fn apply_custom_words(text: &str, custom_words: &[String], threshold: f64) -> String {
    if custom_words.is_empty() {
        return text.to_string();
    }

    // Pre-compute normalized comparison keys to avoid repeated allocations.
    let custom_word_match_keys: Vec<CustomWordMatchKey> = custom_words
        .iter()
        .enumerate()
        .flat_map(|(index, word)| build_custom_word_match_keys(word, index))
        .collect();

    let words: Vec<&str> = text.split_whitespace().collect();
    let mut result = Vec::new();
    let mut i = 0;

    while i < words.len() {
        let mut best_match: Option<(usize, &String, f64)> = None;

        // Consider n-grams up to three words and choose the closest match. A
        // longest-first match can consume a following ordinary word when both
        // candidates happen to share a Soundex code (for example,
        // "Charge B, che" matching "ChargeBee").
        for n in (1..=3).rev() {
            if i + n > words.len() {
                continue;
            }

            let ngram_words = &words[i..i + n];
            // Do not consume across a punctuation boundary. In
            // "Charge B, che", the comma closes the candidate at "B,".
            if ngram_words[..n.saturating_sub(1)]
                .iter()
                .any(|word| !extract_punctuation(word).1.is_empty())
            {
                continue;
            }
            let ngram = build_ngram(ngram_words);

            if let Some((replacement, score)) =
                find_best_match(&ngram, custom_words, &custom_word_match_keys, threshold)
            {
                let is_better = best_match
                    .as_ref()
                    .is_none_or(|(_, _, best_score)| score < *best_score);
                if is_better {
                    best_match = Some((n, replacement, score));
                }
            }
        }

        if let Some((n, replacement, _)) = best_match {
            let ngram_words = &words[i..i + n];
            // Extract punctuation from first and last words of the n-gram.
            let (prefix, _) = extract_punctuation(ngram_words[0]);
            let (_, suffix) = extract_punctuation(ngram_words[n - 1]);

            // Preserve case from first word.
            let corrected = preserve_case_pattern(ngram_words[0], replacement);

            result.push(format!("{}{}{}", prefix, corrected, suffix));
            i += n;
        } else {
            result.push(words[i].to_string());
            i += 1;
        }
    }

    result.join(" ")
}

/// Preserves the case pattern of the original word when applying a replacement
fn preserve_case_pattern(original: &str, replacement: &str) -> String {
    if original.chars().all(|c| c.is_uppercase()) {
        replacement.to_uppercase()
    } else if original.chars().next().is_some_and(|c| c.is_uppercase()) {
        let mut chars: Vec<char> = replacement.chars().collect();
        if let Some(first_char) = chars.get_mut(0) {
            *first_char = first_char.to_uppercase().next().unwrap_or(*first_char);
        }
        chars.into_iter().collect()
    } else {
        replacement.to_string()
    }
}

/// Extracts punctuation prefix and suffix from a word
fn extract_punctuation(word: &str) -> (&str, &str) {
    // String slices use byte offsets. Derive both boundaries from char_indices
    // so multibyte punctuation such as `。` and `「」` can never be split.
    let prefix_end = word
        .char_indices()
        .find(|(_, c)| c.is_alphanumeric())
        .map(|(index, _)| index)
        .unwrap_or(word.len());
    let suffix_start = word
        .char_indices()
        .rev()
        .find(|(_, c)| c.is_alphanumeric())
        .map(|(index, c)| index + c.len_utf8())
        .unwrap_or(0);

    let prefix = if prefix_end > 0 {
        &word[..prefix_end]
    } else {
        ""
    };

    let suffix = if suffix_start < word.len() {
        &word[suffix_start..]
    } else {
        ""
    };

    (prefix, suffix)
}

/// Evidence for the language of the text being cleaned.
///
/// This intentionally describes the transcription output, not Handy's UI
/// language. Unknown output languages fail closed: built-in filler removal is
/// skipped rather than applying a language profile speculatively.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum OutputLanguageEvidence {
    UserSelected(String),
    ModelConstrained(String),
    /// The transcription model itself identified the language (audio-based
    /// LID, e.g. Whisper in auto mode).
    ModelDetected(String),
    /// Handy's spoken-language detector picked it, and the model ran with it.
    Detected(String),
    /// Detected from the transcribed text with high confidence, constrained to
    /// the model's supported languages. Weakest accepted evidence.
    TextDetected(String),
    TranslatedToEnglish,
    Unknown,
}

impl OutputLanguageEvidence {
    pub(crate) fn language(&self) -> Option<&str> {
        match self {
            Self::UserSelected(language)
            | Self::ModelConstrained(language)
            | Self::ModelDetected(language)
            | Self::Detected(language)
            | Self::TextDetected(language) => Some(language),
            Self::TranslatedToEnglish => Some("en"),
            Self::Unknown => None,
        }
    }
}

/// Filler tokens that are not lexical words in any language Handy's models can
/// output, so removing them cannot corrupt text regardless of the (possibly
/// unknown) output language. Kept deliberately conservative: anything that is a
/// real word somewhere ("um" pt/de, "ha" es, "ah"/"eh" interjections, "mm"
/// millimetres) belongs in the language-gated lists instead.
const UNIVERSAL_FILLER_WORDS: &[&str] = &[
    "uh", "uhm", "umm", "uhh", "uhhh", "ehh", "ehm", "ahm", "hmm", "hm", "mmm", "хм", "ммм",
];

/// Elongated / hesitation filler patterns that are unambiguous across languages.
/// Intentionally excludes bare "mm" (millimetres) and language-specific words
/// like "um" (Portuguese/German) or "ha" (Spanish).
static UNIVERSAL_FILLER_PATTERNS: Lazy<Vec<Regex>> = Lazy::new(|| {
    vec![
        Regex::new(r"(?i)\bu+h+m*\b[,.]?").unwrap(),
        Regex::new(r"(?i)\bu+m{2,}\b[,.]?").unwrap(),
        Regex::new(r"(?i)\bh+m{2,}\b[,.]?").unwrap(),
        Regex::new(r"(?i)\bhm\b[,.]?").unwrap(),
        Regex::new(r"(?i)\bm{3,}\b[,.]?").unwrap(),
        Regex::new(r"(?i)\be+h{2,}\b[,.]?").unwrap(),
        Regex::new(r"(?i)\be+h+m+\b[,.]?").unwrap(),
        Regex::new(r"(?i)\ba+h+m+\b[,.]?").unwrap(),
        Regex::new(r"(?i)\ba+h{2,}\b[,.]?").unwrap(),
        Regex::new(r"(?i)\ber{2,}\b[,.]?").unwrap(),
        Regex::new(r"(?i)\berm+\b[,.]?").unwrap(),
        Regex::new(r"(?i)\bхм+\b[,.]?").unwrap(),
        Regex::new(r"(?i)\bмм{2,}\b[,.]?").unwrap(),
    ]
});

/// Filler words that are only safe to remove with evidence for the output
/// language, because the same token is a real word elsewhere (e.g. Portuguese
/// "um" = "a/an", German "um" = "at/around", Spanish "ha" = "has").
fn gated_filler_words_for_language(lang: &str) -> &'static [&'static str] {
    let base_lang = lang.split(&['-', '_'][..]).next().unwrap_or(lang);

    match base_lang {
        "en" => &["um", "ah", "eh", "er", "erm"],
        "de" => &["äh", "ähm"],
        "fr" => &["euh"],
        _ => &[],
    }
}

/// Common function/hesitation words that are almost always accidental restarts
/// when repeated back-to-back (e.g. "I I think", "the the project"). Kept
/// conservative so intentional phrases like "no no is fine" are preserved.
const DISFLUENCY_REPEAT_WORDS: &[&str] = &[
    "i", "we", "you", "they", "he", "she", "it", "the", "a", "an", "to", "in", "on", "of", "for",
    "and", "but", "or", "so", "is", "are", "was", "were", "have", "has", "had", "that", "this",
    "my", "our", "your", "their", "just", "very", "like", "be", "do", "can", "will", "would",
    "should", "could",
];

static ORPHAN_COMMA_PATTERN: Lazy<Regex> = Lazy::new(|| Regex::new(r",\s*,").unwrap());
static SPACE_BEFORE_PUNCT_PATTERN: Lazy<Regex> =
    Lazy::new(|| Regex::new(r"\s+([,.;:!?])").unwrap());
static MULTI_SPACE_PATTERN: Lazy<Regex> = Lazy::new(|| Regex::new(r"\s{2,}").unwrap());
static LEADING_COMMA_PATTERN: Lazy<Regex> = Lazy::new(|| Regex::new(r"^,\s*").unwrap());

/// Discourse openers where a trailing comma should remain intact if a filler
/// immediately followed them (e.g. "Well, uhm, I think" -> "Well, I think").
const DISCOURSE_OPENERS: &[&str] = &[
    "well", "oh", "okay", "ok", "yes", "no", "actually", "anyway", "hey", "hi", "hello",
    "honestly", "look", "listen", "said", "asked",
];

/// Collapses repeated words (3+ repetitions) to a single instance.
/// E.g., "wh wh wh wh" -> "wh", "I I I I" -> "I"
fn collapse_stutters(text: &str) -> String {
    let words: Vec<&str> = text.split_whitespace().collect();
    if words.is_empty() {
        return text.to_string();
    }

    let mut result: Vec<&str> = Vec::new();
    let mut i = 0;

    while i < words.len() {
        let word = words[i];
        let word_lower = word.to_lowercase();

        if word_lower.chars().all(|c| c.is_alphabetic()) {
            // Count consecutive repetitions (case-insensitive)
            let mut count = 1;
            while i + count < words.len() && words[i + count].to_lowercase() == word_lower {
                count += 1;
            }

            // If 3+ repetitions, collapse to single instance
            if count >= 3 {
                result.push(word);
                i += count;
            } else {
                result.push(word);
                i += 1;
            }
        } else {
            result.push(word);
            i += 1;
        }
    }

    result.join(" ")
}

/// Whether a word appended to `kept` would open a sentence: nothing but
/// whitespace so far, or the last visible character ends a sentence.
fn opens_sentence(kept: &str) -> bool {
    kept.trim_end()
        .chars()
        .next_back()
        .is_none_or(|c| matches!(c, '.' | '!' | '?' | '…'))
}

/// Appends `segment` to `kept`. While `capital_owed` is set, the first
/// alphanumeric character of `segment` is uppercased and the debt is settled.
fn push_restoring_capital(kept: &mut String, segment: &str, capital_owed: &mut bool) {
    if *capital_owed {
        if let Some((index, first)) = segment.char_indices().find(|(_, c)| c.is_alphanumeric()) {
            *capital_owed = false;
            kept.push_str(&segment[..index]);
            kept.extend(first.to_uppercase());
            kept.push_str(&segment[index + first.len_utf8()..]);
            return;
        }
    }
    kept.push_str(segment);
}

/// Returns true if the word immediately before a trailing comma in `kept` is a
/// discourse opener whose comma should be preserved (e.g., "Well, uhm," -> "Well,").
fn ends_with_discourse_opener_comma(kept: &str) -> bool {
    let trimmed = kept.trim_end();
    let Some(before_comma) = trimmed.strip_suffix(',') else {
        return false;
    };
    let prev_word = before_comma
        .split_whitespace()
        .next_back()
        .unwrap_or("")
        .trim_matches(|c: char| !c.is_alphanumeric())
        .to_lowercase();
    DISCOURSE_OPENERS.contains(&prev_word.as_str())
}

/// Deletes every match of one filler pattern. A capitalized filler that opened
/// a sentence hands its capital to the word that takes its place, so
/// "Um, so I think" becomes "So I think" rather than "so I think".
/// When a mid-sentence parenthetical filler like ", uh," or ", um," is removed,
/// its orphaned preceding comma is also removed (unless after a discourse opener
/// such as "Well,").
fn remove_filler_matches(text: &str, pattern: &Regex) -> String {
    let mut kept = String::with_capacity(text.len());
    let mut resume = 0;
    let mut capital_owed = false;

    for filler in pattern.find_iter(text) {
        push_restoring_capital(&mut kept, &text[resume..filler.start()], &mut capital_owed);
        let matched = filler.as_str();
        if matched.ends_with(',') && !ends_with_discourse_opener_comma(&kept) {
            let trimmed_len = kept.trim_end().len();
            if trimmed_len > 0 && kept[..trimmed_len].ends_with(',') {
                kept.truncate(trimmed_len - 1);
            }
        }
        let capitalized = matched.starts_with(char::is_uppercase);
        capital_owed |= capitalized && opens_sentence(&kept);
        resume = filler.end();
    }
    push_restoring_capital(&mut kept, &text[resume..], &mut capital_owed);

    kept
}

/// Collapses back-to-back accidental word restarts (e.g., "I I think" -> "I think",
/// "the the project" -> "the project") while preserving intentional emphasis like
/// "no no is fine".
fn remove_disfluency_repetitions(text: &str) -> String {
    let words: Vec<&str> = text.split_whitespace().collect();
    if words.len() < 2 {
        return text.to_string();
    }

    let mut result: Vec<&str> = Vec::with_capacity(words.len());
    let mut i = 0;
    while i < words.len() {
        let word = words[i];
        let (prefix, suffix) = extract_punctuation(word);
        let clean = word[prefix.len()..word.len() - suffix.len()].to_lowercase();

        if prefix.is_empty()
            && suffix.is_empty()
            && DISFLUENCY_REPEAT_WORDS.contains(&clean.as_str())
        {
            result.push(word);
            let mut next = i + 1;
            while next < words.len() {
                let (np, ns) = extract_punctuation(words[next]);
                let next_clean = words[next][np.len()..words[next].len() - ns.len()].to_lowercase();
                if np.is_empty() && next_clean == clean {
                    if !ns.is_empty() {
                        // Keep the last occurrence if it carries trailing punctuation.
                        result.pop();
                        result.push(words[next]);
                        next += 1;
                        break;
                    }
                    next += 1;
                } else {
                    break;
                }
            }
            i = next;
        } else {
            result.push(word);
            i += 1;
        }
    }

    result.join(" ")
}

/// Removes filler words from transcription output when enabled.
///
/// Built-in removal is two-tiered: universal hesitation patterns apply regardless
/// of language evidence, while [`gated_filler_words_for_language`] tokens are
/// only removed when the output language is known. A custom list is an
/// explicit user override and replaces both tiers without requiring language
/// evidence. `Some(empty vec)` disables removal, preserving the legacy
/// power-user setting. The master toggle takes precedence over both built-in
/// and custom lists.
pub fn remove_filler_words(
    text: &str,
    language: &OutputLanguageEvidence,
    custom_filler_words: &Option<Vec<String>>,
    enabled: bool,
) -> String {
    if !enabled {
        return text.to_string();
    }

    let mut filtered = text.to_string();

    match custom_filler_words {
        Some(words) => {
            if words.is_empty() {
                return filtered;
            }
            for word in words {
                if let Ok(pattern) = Regex::new(&format!(r"(?i)\b{}\b[,.]?", regex::escape(word))) {
                    filtered = remove_filler_matches(&filtered, &pattern);
                }
            }
        }
        None => {
            for pattern in UNIVERSAL_FILLER_PATTERNS.iter() {
                filtered = remove_filler_matches(&filtered, pattern);
            }
            let gated = language
                .language()
                .map(gated_filler_words_for_language)
                .unwrap_or_default();
            for word in gated {
                if let Ok(pattern) = Regex::new(&format!(r"(?i)\b{}\b[,.]?", regex::escape(word))) {
                    filtered = remove_filler_matches(&filtered, &pattern);
                }
            }
            // Unused fallback kept compatible if referenced elsewhere.
            let _ = UNIVERSAL_FILLER_WORDS;
            filtered = remove_disfluency_repetitions(&filtered);
        }
    }

    // Clean up any orphaned punctuation left behind after filler deletion.
    filtered = ORPHAN_COMMA_PATTERN.replace_all(&filtered, ",").to_string();
    filtered = SPACE_BEFORE_PUNCT_PATTERN
        .replace_all(&filtered, "$1")
        .to_string();
    filtered = LEADING_COMMA_PATTERN
        .replace(filtered.trim(), "")
        .to_string();

    // Clean up any orphaned punctuation left behind after filler deletion.
    filtered = ORPHAN_COMMA_PATTERN.replace_all(&filtered, ",").to_string();
    filtered = SPACE_BEFORE_PUNCT_PATTERN
        .replace_all(&filtered, "$1")
        .to_string();
    filtered = LEADING_COMMA_PATTERN
        .replace(filtered.trim(), "")
        .to_string();

    filtered
}

/// Applies non-filler transcription cleanup.
///
/// Kept separate from [`remove_filler_words`] so disabling filler deletion
/// does not also disable the existing repeated-word and whitespace cleanup.
pub fn normalize_transcription_output(text: &str) -> String {
    let mut normalized = collapse_stutters(text);

    // Clean up multiple spaces to single space
    normalized = MULTI_SPACE_PATTERN
        .replace_all(&normalized, " ")
        .to_string();

    // Trim leading/trailing whitespace
    normalized.trim().to_string()
}

// ---------------------------------------------------------------------------
// Smart List Formatting (Wispr Flow-style bullet & numbered list extraction)
// ---------------------------------------------------------------------------

static NUMBERED_ORDINAL_MARKER: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)\b(?:(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)|(1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th))\b[,:\s-]*")
        .unwrap()
});

static NUMBERED_DIGIT_MARKER: Lazy<Regex> =
    Lazy::new(|| Regex::new(r"(?:^|[\s,;:])(\d{1,2})\.\s*").unwrap());

static NUMBERED_WORD_MARKER: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:^|[.!?]\s+|,\s+)(?:number\s+)?(one|two|three|four|five|six|seven|eight|nine|ten)[,:\.]\s+")
        .unwrap()
});

static BULLET_LEAD_IN_CUE: Lazy<Regex> = Lazy::new(|| {
    Regex::new(
        r"(?i)^(?:i\s+need\s+to\s+(?:buy|get|pick\s+up|grab|do|finish|remember|prepare|pack|make|bring|send)|i\s+have\s+to\s+(?:buy|get|do|finish|remember)|we\s+need\s+to\s+(?:buy|get|do|finish|prepare|bring)|(?:here\s+are|these\s+are)\s+(?:the\s+)?(?:items|things|tasks|steps|points)|(?:shopping|grocery|todo|to-do|packing)\s+list|items|things\s+to\s+(?:buy|do|get|remember)|buy|get|remember\s+to\s+(?:buy|get))\s*:?\s+",
    )
    .unwrap()
});

static SENTENCE_SPLIT_BOUNDARY: Lazy<Regex> = Lazy::new(|| Regex::new(r"([.!?])\s+").unwrap());

fn ordinal_to_index(token: &str) -> Option<usize> {
    match token.to_lowercase().as_str() {
        "first" | "1st" | "one" => Some(1),
        "second" | "2nd" | "two" => Some(2),
        "third" | "3rd" | "three" => Some(3),
        "fourth" | "4th" | "four" => Some(4),
        "fifth" | "5th" | "five" => Some(5),
        "sixth" | "6th" | "six" => Some(6),
        "seventh" | "7th" | "seven" => Some(7),
        "eighth" | "8th" | "eight" => Some(8),
        "ninth" | "9th" | "nine" => Some(9),
        "tenth" | "10th" | "ten" => Some(10),
        _ => None,
    }
}

fn capitalize_first_char(s: &str) -> String {
    let trimmed = s.trim();
    let mut chars = trimmed.chars();
    match chars.next() {
        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
        None => String::new(),
    }
}

fn clean_list_item(raw: &str) -> String {
    let trimmed = raw
        .trim()
        .trim_end_matches([',', ';', '.'])
        .trim_start_matches(['-', '*', '•', ',', ';', ':'])
        .trim();
    capitalize_first_char(trimmed)
}

/// Attempts to parse a sequential numbered list using a marker regex whose
/// capture group 1 (or 2) holds the ordinal/word/digit token.
fn try_format_sequential_markers(text: &str, pattern: &Regex, is_numeric: bool) -> Option<String> {
    let mut markers: Vec<(usize, usize, usize)> = Vec::new();
    for caps in pattern.captures_iter(text) {
        let full = caps.get(0)?;
        let token_match = caps.get(1).or_else(|| caps.get(2))?;
        let idx = if is_numeric {
            token_match.as_str().parse::<usize>().ok()?
        } else {
            ordinal_to_index(token_match.as_str())?
        };
        markers.push((full.start(), full.end(), idx));
    }

    // Find the first run starting at 1 and incrementing sequentially (1, 2, ...).
    let start_pos = markers.iter().position(|(_, _, idx)| *idx == 1)?;
    let mut sequence: Vec<(usize, usize, usize)> = vec![markers[start_pos]];
    let mut expected = 2;
    for &(s, e, idx) in &markers[start_pos + 1..] {
        if idx == expected {
            sequence.push((s, e, idx));
            expected += 1;
        }
    }

    if sequence.len() < 2 {
        return None;
    }

    let intro = text[..sequence[0].0]
        .trim()
        .trim_end_matches([',', ';'])
        .trim();

    let mut lines: Vec<String> = Vec::new();
    if !intro.is_empty() {
        lines.push(intro.to_string());
    }

    for (pos, &(_, content_start, number)) in sequence.iter().enumerate() {
        let content_end = sequence
            .get(pos + 1)
            .map(|&(next_start, _, _)| next_start)
            .unwrap_or(text.len());
        let item = clean_list_item(&text[content_start..content_end]);
        if item.is_empty() {
            return None;
        }
        lines.push(format!("{number}. {item}"));
    }

    Some(lines.join("\n"))
}

/// Attempts to parse a spoken comma + "and" list with 3+ concise items into
/// Markdown bullet points (`- Item`).
fn try_format_bullet_list(sentence: &str) -> Option<String> {
    let trimmed = sentence.trim();
    if trimmed.is_empty() || trimmed.contains('\n') {
        return None;
    }

    // Avoid mangling questions.
    if trimmed.ends_with('?') {
        return None;
    }

    let (heading, body): (Option<String>, &str) = if let Some(colon_idx) = trimmed.find(':') {
        let head = trimmed[..colon_idx].trim();
        let rest = trimmed[colon_idx + 1..].trim();
        if !rest.is_empty() && head.split_whitespace().count() <= 8 {
            (Some(format!("{head}:")), rest)
        } else {
            return None;
        }
    } else if let Some(m) = BULLET_LEAD_IN_CUE.find(trimmed) {
        (None, &trimmed[m.end()..])
    } else {
        return None;
    };

    let body = body.trim().trim_end_matches(['.', '!']).trim();
    if !body.contains(',') {
        return None;
    }

    // Split by comma first.
    let comma_parts: Vec<&str> = body
        .split(',')
        .map(str::trim)
        .filter(|p| !p.is_empty())
        .collect();
    if comma_parts.len() < 2 {
        return None;
    }

    let mut items: Vec<String> = Vec::new();
    let last_idx = comma_parts.len() - 1;

    for (i, part) in comma_parts.iter().enumerate() {
        if i == last_idx {
            // Handle both Oxford comma ("..., and butter") and non-Oxford ("bread and butter").
            if let Some(after_and) = part
                .strip_prefix("and ")
                .or_else(|| part.strip_prefix("And "))
            {
                let item = clean_list_item(after_and);
                if item.is_empty() {
                    return None;
                }
                items.push(item);
            } else if let Some(and_pos) = part.rfind(" and ") {
                let first = clean_list_item(&part[..and_pos]);
                let second = clean_list_item(&part[and_pos + 5..]);
                if first.is_empty() || second.is_empty() {
                    return None;
                }
                items.push(first);
                items.push(second);
            } else {
                // No trailing "and" conjunction: require explicit colon heading + 3+ comma items.
                if heading.is_none() || comma_parts.len() < 3 {
                    return None;
                }
                let item = clean_list_item(part);
                if item.is_empty() {
                    return None;
                }
                items.push(item);
            }
        } else {
            let item = clean_list_item(part);
            if item.is_empty() {
                return None;
            }
            items.push(item);
        }
    }

    // Guard against false positives: require 3+ concise items without internal sentence breaks.
    if items.len() < 3 {
        return None;
    }
    if items.iter().any(|item| {
        item.split_whitespace().count() > 8
            || item.chars().count() > 60
            || item.contains('.')
            || item.contains('!')
            || item.contains('?')
    }) {
        return None;
    }

    let mut lines: Vec<String> = Vec::with_capacity(items.len() + 1);
    if let Some(h) = heading {
        lines.push(h);
    }
    for item in items {
        lines.push(format!("- {item}"));
    }
    Some(lines.join("\n"))
}

/// Converts spoken lists into clean formatted bullet or numbered lists.
///
/// Supports:
/// - Spoken numbered lists (`"First ..., second ..., third ..."`, `"1. ... 2. ..."`, `"One, ... Two, ..."`)
/// - Spoken bullet lists (`"I need to buy milk, eggs, bread and butter."` → `- Milk\n- Eggs\n- Bread\n- Butter`)
///
/// Conservative by design: normal sentences and 2-item pairs are left unchanged.
pub fn format_smart_lists(text: &str) -> String {
    let trimmed = text.trim();
    if trimmed.is_empty() {
        return String::new();
    }

    // Check whole utterance for sequential numbered lists first.
    if let Some(formatted) = try_format_sequential_markers(trimmed, &NUMBERED_ORDINAL_MARKER, false)
    {
        return formatted;
    }
    if let Some(formatted) = try_format_sequential_markers(trimmed, &NUMBERED_DIGIT_MARKER, true) {
        return formatted;
    }
    if let Some(formatted) = try_format_sequential_markers(trimmed, &NUMBERED_WORD_MARKER, false) {
        return formatted;
    }

    // Try bullet list formatting on the full text first, then per sentence.
    if let Some(formatted) = try_format_bullet_list(trimmed) {
        return formatted;
    }

    let mut changed = false;
    let mut out = Vec::new();
    let mut start = 0;

    for m in SENTENCE_SPLIT_BOUNDARY.find_iter(trimmed) {
        let seg_end = m.start() + 1; // include punctuation char
        let seg = trimmed[start..seg_end].trim();
        if let Some(formatted) = try_format_bullet_list(seg) {
            out.push(formatted);
            changed = true;
        } else {
            out.push(seg.to_string());
        }
        start = m.end();
    }
    let tail = trimmed[start..].trim();
    if !tail.is_empty() {
        if let Some(formatted) = try_format_bullet_list(tail) {
            out.push(formatted);
            changed = true;
        } else {
            out.push(tail.to_string());
        }
    }

    if changed {
        out.join("\n")
    } else {
        text.to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Exercise the complete cleanup sequence with an explicitly selected
    /// language. Individual tests below predate the split between filler
    /// removal and non-filler normalization.
    fn filter_transcription_output(
        text: &str,
        language: &str,
        custom_filler_words: &Option<Vec<String>>,
    ) -> String {
        let language = OutputLanguageEvidence::UserSelected(language.to_string());
        let filtered = remove_filler_words(text, &language, custom_filler_words, true);
        normalize_transcription_output(&filtered)
    }

    #[test]
    fn test_apply_custom_words_exact_match() {
        let text = "hello world";
        let custom_words = vec!["Hello".to_string(), "World".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert_eq!(result, "Hello World");
    }

    #[test]
    fn test_apply_custom_words_fuzzy_match() {
        let text = "helo wrold";
        let custom_words = vec!["hello".to_string(), "world".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert_eq!(result, "hello world");
    }

    #[test]
    fn test_preserve_case_pattern() {
        assert_eq!(preserve_case_pattern("HELLO", "world"), "WORLD");
        assert_eq!(preserve_case_pattern("Hello", "world"), "World");
        assert_eq!(preserve_case_pattern("hello", "WORLD"), "WORLD");
    }

    #[test]
    fn test_extract_punctuation() {
        assert_eq!(extract_punctuation("hello"), ("", ""));
        assert_eq!(extract_punctuation("!hello?"), ("!", "?"));
        assert_eq!(extract_punctuation("...hello..."), ("...", "..."));
    }

    #[test]
    fn test_extract_punctuation_uses_unicode_boundaries() {
        assert_eq!(extract_punctuation("你好。"), ("", "。"));
        assert_eq!(extract_punctuation("「你好」"), ("「", "」"));
        assert_eq!(extract_punctuation("你好！"), ("", "！"));
    }

    #[test]
    fn test_empty_custom_words() {
        let text = "hello world";
        let custom_words = vec![];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert_eq!(result, "hello world");
    }

    #[test]
    fn test_filter_filler_words() {
        let text = "So uhm I was thinking uh about this";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "So I was thinking about this");
    }

    #[test]
    fn test_filter_filler_words_case_insensitive() {
        let text = "UHM this is UH a test";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "This is a test");
    }

    #[test]
    fn test_filter_filler_words_with_punctuation() {
        let text = "Well, uhm, I think, uh. that's right";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "Well, I think, that's right");
    }

    #[test]
    fn test_filter_cleans_whitespace() {
        let text = "Hello    world   test";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "Hello world test");
    }

    #[test]
    fn test_filter_trims() {
        let text = "  Hello world  ";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "Hello world");
    }

    #[test]
    fn test_filter_combined() {
        let text = "  Uhm, so I was, uh, thinking about this  ";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "So I was thinking about this");
    }

    #[test]
    fn test_filter_leading_filler_keeps_sentence_capital() {
        let result = filter_transcription_output("Um, so I think we should ship it.", "en", &None);
        assert_eq!(result, "So I think we should ship it.");

        let result = filter_transcription_output("That works. Um, let me check.", "en", &None);
        assert_eq!(result, "That works. Let me check.");

        // Mid-sentence there is no capital to hand over.
        let result = filter_transcription_output("He said, Um, not today.", "en", &None);
        assert_eq!(result, "He said, not today.");
    }

    #[test]
    fn test_filter_preserves_valid_text() {
        let text = "This is a completely normal sentence.";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "This is a completely normal sentence.");
    }

    #[test]
    fn test_filter_stutter_collapse() {
        let text = "w wh wh wh wh wh wh wh wh wh why";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "w wh why");
    }

    #[test]
    fn test_filter_stutter_short_words() {
        let text = "I I I I think so so so so";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "I think so");
    }

    #[test]
    fn test_filter_stutter_longer_words() {
        let text = "Check data doc doc doc doc documentation.";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "Check data doc documentation.");
    }

    #[test]
    fn test_filter_stutter_mixed_case() {
        let text = "No NO no NO no";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "No");
    }

    #[test]
    fn test_filter_stutter_preserves_two_repetitions() {
        let text = "no no is fine";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "no no is fine");
    }

    #[test]
    fn test_filter_english_removes_um() {
        let text = "um I think um this is good";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "I think this is good");
    }

    #[test]
    fn test_filter_portuguese_preserves_um() {
        // "um" means "a/an" in Portuguese
        let text = "um gato bonito";
        let result = filter_transcription_output(text, "pt", &None);
        assert_eq!(result, "um gato bonito");
    }

    #[test]
    fn test_filter_spanish_preserves_ha() {
        // "ha" means "has" in Spanish
        let text = "ha sido un buen día";
        let result = filter_transcription_output(text, "es", &None);
        assert_eq!(result, "ha sido un buen día");
    }

    #[test]
    fn test_filter_language_code_with_region() {
        // "pt-BR" should normalize to "pt"
        let text = "um gato bonito";
        let result = filter_transcription_output(text, "pt-BR", &None);
        assert_eq!(result, "um gato bonito");
    }

    #[test]
    fn test_filter_custom_filler_words_override() {
        let custom = Some(vec!["okay".to_string(), "right".to_string()]);
        let text = "okay so I think right this works";
        let result = filter_transcription_output(text, "en", &custom);
        assert_eq!(result, "so I think this works");
    }

    #[test]
    fn test_filter_custom_filler_words_empty_disables() {
        let custom = Some(vec![]);
        let text = "So uhm I was thinking uh about this";
        let result = filter_transcription_output(text, "en", &custom);
        // No filler words removed since custom list is empty
        assert_eq!(result, "So uhm I was thinking uh about this");
    }

    #[test]
    fn test_filter_unknown_language_still_removes_universal_fillers() {
        let text = "uh I think uhm this works";
        let result = filter_transcription_output(text, "xx", &None);
        assert_eq!(result, "I think this works");
    }

    #[test]
    fn test_filter_unknown_language_does_not_remove_um() {
        let text = "um I think this works";
        let result = filter_transcription_output(text, "xx", &None);
        assert_eq!(result, "um I think this works");
    }

    #[test]
    fn test_filter_unknown_evidence_removes_universal_keeps_gated() {
        let filtered = remove_filler_words(
            "uhh bueno hmm creo que um ha llegado",
            &OutputLanguageEvidence::Unknown,
            &None,
            true,
        );
        assert_eq!(
            normalize_transcription_output(&filtered),
            "bueno creo que um ha llegado"
        );

        let cyrillic = remove_filler_words(
            "хм я думаю ммм это работает",
            &OutputLanguageEvidence::Unknown,
            &None,
            true,
        );
        assert_eq!(
            normalize_transcription_output(&cyrillic),
            "я думаю это работает"
        );
    }

    #[test]
    fn test_filter_german_gated_fillers_require_evidence() {
        let text = "äh ich glaube ähm das passt";

        let unknown = remove_filler_words(text, &OutputLanguageEvidence::Unknown, &None, true);
        assert_eq!(normalize_transcription_output(&unknown), text);

        let result = filter_transcription_output(text, "de", &None);
        assert_eq!(result, "ich glaube das passt");
    }

    #[test]
    fn test_filter_preserves_millimetre_unit() {
        // "mm" was removed from the filler lists because it eats units.
        let text = "the screw is 5 mm long";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "the screw is 5 mm long");
    }

    #[test]
    fn test_filter_detected_evidence_unlocks_gated_fillers() {
        let model = remove_filler_words(
            "um I think this works",
            &OutputLanguageEvidence::ModelDetected("en".to_string()),
            &None,
            true,
        );
        assert_eq!(normalize_transcription_output(&model), "I think this works");

        let text = remove_filler_words(
            "euh je pense que ça marche",
            &OutputLanguageEvidence::TextDetected("fr".to_string()),
            &None,
            true,
        );
        assert_eq!(
            normalize_transcription_output(&text),
            "je pense que ça marche"
        );
    }

    #[test]
    fn test_filter_master_toggle_disables_custom_and_builtin_removal() {
        let text = "um customword I think";
        let language = OutputLanguageEvidence::UserSelected("en".to_string());
        let custom = Some(vec!["customword".to_string()]);

        let result = remove_filler_words(text, &language, &custom, false);

        assert_eq!(result, text);
    }

    #[test]
    fn test_filter_custom_words_apply_without_language_evidence() {
        let custom = Some(vec!["customword".to_string()]);
        let text = "customword should be removed but um should remain";

        let filtered = remove_filler_words(text, &OutputLanguageEvidence::Unknown, &custom, true);
        let result = normalize_transcription_output(&filtered);

        assert_eq!(result, "should be removed but um should remain");
    }

    #[test]
    fn test_apply_custom_words_ngram_two_words() {
        let text = "il cui nome è Charge B, che permette";
        let custom_words = vec!["ChargeBee".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert!(result.contains("ChargeBee,"), "unexpected result: {result}");
        assert!(!result.contains("Charge B"));
    }

    #[test]
    fn test_apply_custom_words_ngram_three_words() {
        let text = "use Chat G P T for this";
        let custom_words = vec!["ChatGPT".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert!(result.contains("ChatGPT"));
    }

    #[test]
    fn test_apply_custom_words_prefers_longer_ngram() {
        let text = "Open AI GPT model";
        let custom_words = vec!["OpenAI".to_string(), "GPT".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert_eq!(result, "OpenAI GPT model");
    }

    #[test]
    fn test_apply_custom_words_ngram_preserves_case() {
        let text = "CHARGE B is great";
        let custom_words = vec!["ChargeBee".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert!(result.contains("CHARGEBEE"));
    }

    #[test]
    fn test_apply_custom_words_ngram_with_spaces_in_custom() {
        // Custom word with space should also match against split words
        let text = "using Mac Book Pro";
        let custom_words = vec!["MacBook Pro".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert_eq!(result, "using MacBook Pro");
    }

    #[test]
    fn test_apply_custom_words_trailing_number_not_doubled() {
        // Verify that trailing non-alpha chars (like numbers) aren't double-counted
        // between build_ngram stripping them and extract_punctuation capturing them
        let text = "use GPT4 for this";
        let custom_words = vec!["GPT-4".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        // Should NOT produce "GPT-44" (double-counting the trailing 4)
        assert!(
            !result.contains("GPT-44"),
            "got double-counted result: {}",
            result
        );
    }

    #[test]
    fn test_apply_custom_words_matches_ampersand_word() {
        let text = "send it to RD for review";
        let custom_words = vec!["R&D".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.18);
        assert_eq!(result, "send it to R&D for review");
    }

    #[test]
    fn test_apply_custom_words_matches_spoken_ampersand_word() {
        let text = "send it to R and D for review";
        let custom_words = vec!["R&D".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.18);
        assert_eq!(result, "send it to R&D for review");
    }

    #[test]
    fn test_apply_custom_words_preserves_ampersand_word() {
        let text = "send it to R&D for review";
        let custom_words = vec!["R&D".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.18);
        assert_eq!(result, "send it to R&D for review");
    }

    #[test]
    fn test_apply_custom_words_handles_unicode_punctuation() {
        let text = "「Handee。」";
        let custom_words = vec!["Handy".to_string()];
        let result = apply_custom_words(text, &custom_words, 0.5);
        assert_eq!(result, "「Handy。」");
    }

    #[test]
    fn test_apply_custom_words_skips_cjk_fuzzy_matching() {
        let text = "你好。";
        let custom_words = vec!["你号".to_string()];
        let result = apply_custom_words(text, &custom_words, 1.0);
        assert_eq!(result, text);
    }

    #[test]
    fn test_wispr_flow_filler_example() {
        let text = "Hmm, I think, uh, we should, um, complete this project tomorrow.";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "I think we should complete this project tomorrow.");
    }

    #[test]
    fn test_elongated_fillers_removed() {
        let text = "Ummm, hmmm, I uhhhh think errr we ahhh got ermm it done.";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "I think we got it done.");
    }

    #[test]
    fn test_disfluency_two_word_repetitions_removed() {
        let text = "I I think we we should fix the the bug.";
        let result = filter_transcription_output(text, "en", &None);
        assert_eq!(result, "I think we should fix the bug.");
    }

    #[test]
    fn test_smart_list_bullet_example() {
        let text = "I need to buy milk, eggs, bread and butter.";
        assert_eq!(
            format_smart_lists(text),
            "- Milk\n- Eggs\n- Bread\n- Butter"
        );
    }

    #[test]
    fn test_smart_list_bullet_oxford_comma_and_colon() {
        let text = "Shopping list: milk, eggs, bread, and butter.";
        assert_eq!(
            format_smart_lists(text),
            "Shopping list:\n- Milk\n- Eggs\n- Bread\n- Butter"
        );
    }

    #[test]
    fn test_smart_list_numbered_ordinals() {
        let text = "First buy milk, second buy eggs, third buy bread.";
        assert_eq!(
            format_smart_lists(text),
            "1. Buy milk\n2. Buy eggs\n3. Buy bread"
        );
    }

    #[test]
    fn test_smart_list_numbered_with_intro_and_digits() {
        let text = "Here is the plan. 1. Check logs 2. Fix bug 3. Deploy.";
        assert_eq!(
            format_smart_lists(text),
            "Here is the plan.\n1. Check logs\n2. Fix bug\n3. Deploy"
        );
    }

    #[test]
    fn test_smart_list_numbered_spoken_words() {
        let text = "One, milk. Two, eggs. Three, bread.";
        assert_eq!(format_smart_lists(text), "1. Milk\n2. Eggs\n3. Bread");
    }

    #[test]
    fn test_smart_list_preserves_normal_sentences_and_pairs() {
        let pair = "I need to buy milk and eggs.";
        assert_eq!(format_smart_lists(pair), pair);

        let prose =
            "Yesterday we walked through the park, talked about the weather, and went home.";
        assert_eq!(format_smart_lists(prose), prose);
    }
}
