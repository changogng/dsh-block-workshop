//! The Rust port of `lib/update-solver.js`.
//!
//! The deterministic core (the exported `solveModUpdatesCore`) is ported together with the
//! default evaluator from `lib/mod-compat.js`: duplicate / missing-dependency / dependency /
//! conflict / annotation issues, Forge/Maven intervals and Fabric predicates.
//!
//! Limitations of the JavaScript emulation kept here:
//! - `String.prototype.localeCompare` is approximated by a case-insensitive comparison with
//!   lower-case-before-upper-case tie breaking. ASCII ids (the recorded inputs) agree; ICU
//!   collation of accents and some punctuation can differ.
//! - Lone surrogate strings cannot be represented by a Rust `String`; they are read through
//!   `js::string_units` and lossily replaced.
//!
//! The generated wire reads the argument as a `serde_json::Value`: a JavaScript `undefined`
//! arrives as the `$undefined` marker and `null` as JSON null, so the two stay distinct as in
//! JavaScript. `null` throws `TypeError: Cannot read properties of null (reading 'baseInfos')`;
//! `undefined` selects the default `{}` and returns an empty result.

use serde_json::{Map, Value};
use std::cmp::Ordering;
use std::collections::{HashMap, HashSet};
use std::time::Instant;

// ---------------------------------------------------------------------------------------------
// JavaScript value helpers.
// ---------------------------------------------------------------------------------------------

fn undefined_value() -> Value {
    let mut m = Map::new();
    m.insert("$undefined".to_string(), Value::Bool(true));
    Value::Object(m)
}

fn is_undefined(v: &Value) -> bool {
    crate::js::is_undefined(v)
}

fn is_nullish(v: &Value) -> bool {
    v.is_null() || is_undefined(v)
}

fn clone_or_undefined(v: Option<&Value>) -> Value {
    match v {
        Some(v) => v.clone(),
        None => undefined_value(),
    }
}

/// A property read: `v[key]` for a plain object, `undefined` otherwise.
fn prop<'a>(v: &'a Value, key: &str) -> Option<&'a Value> {
    match v {
        Value::Object(o) => o.get(key),
        _ => None,
    }
}

fn truthy_opt(v: Option<&Value>) -> bool {
    v.is_some_and(is_truthy)
}

fn js_typeof(v: &Value) -> &'static str {
    if is_undefined(v) {
        return "undefined";
    }
    match v {
        Value::Null => "object",
        Value::Bool(_) => "boolean",
        Value::Number(_) => "number",
        Value::String(_) => "string",
        Value::Array(_) => "object",
        Value::Object(o) => {
            if o.len() == 1 {
                if o.contains_key("$num") {
                    return "number";
                }
                if o.contains_key("$utf16") {
                    return "string";
                }
                if o.contains_key("$bigint") {
                    return "bigint";
                }
            }
            "object"
        }
    }
}

/// The text of a JS string value (`Value::String` or the `$utf16` marker), else `None`.
fn string_value(v: &Value) -> Option<String> {
    match v {
        Value::String(s) => Some(s.clone()),
        _ => crate::js::string_units(v).map(|units| String::from_utf16_lossy(&units)),
    }
}

fn is_truthy(v: &Value) -> bool {
    if is_undefined(v) {
        return false;
    }
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|x| x != 0.0 && !x.is_nan()),
        Value::String(s) => !s.is_empty(),
        Value::Array(_) => true,
        Value::Object(_) => {
            if let Some(x) = crate::js::as_number(v) {
                return x != 0.0 && !x.is_nan();
            }
            if let Some(s) = string_value(v) {
                return !s.is_empty();
            }
            true
        }
    }
}

/// `String(v)` for the values the solver reads. Arrays follow `Array.prototype.toString`.
fn js_to_string(v: &Value) -> String {
    if is_undefined(v) {
        return "undefined".to_string();
    }
    match v {
        Value::Null => "null".to_string(),
        Value::Bool(b) => {
            if *b {
                "true".to_string()
            } else {
                "false".to_string()
            }
        }
        Value::Number(n) => crate::js::number_to_string(n.as_f64().unwrap_or(f64::NAN)),
        Value::String(s) => s.clone(),
        Value::Array(items) => {
            let mut parts: Vec<String> = Vec::with_capacity(items.len());
            for item in items {
                if is_nullish(item) {
                    parts.push(String::new());
                } else {
                    parts.push(js_to_string(item));
                }
            }
            parts.join(",")
        }
        Value::Object(o) => {
            if let Some(x) = crate::js::as_number(v) {
                return crate::js::number_to_string(x);
            }
            if let Some(s) = string_value(v) {
                return s;
            }
            if let Some(Value::String(b)) = o.get("$bigint") {
                return b.clone();
            }
            "[object Object]".to_string()
        }
    }
}

fn js_string_of(v: Option<&Value>) -> String {
    match v {
        Some(v) => js_to_string(v),
        None => "undefined".to_string(),
    }
}

/// `String(v ?? '')`.
fn js_string_or_empty(v: Option<&Value>) -> String {
    match v {
        None => String::new(),
        Some(v) if is_nullish(v) => String::new(),
        Some(v) => js_to_string(v),
    }
}

fn is_js_whitespace(c: char) -> bool {
    matches!(c,
        '\u{0009}'..='\u{000D}' | ' ' | '\u{00A0}' | '\u{1680}' | '\u{2000}'..='\u{200A}'
        | '\u{2028}' | '\u{2029}' | '\u{202F}' | '\u{205F}' | '\u{3000}' | '\u{FEFF}')
}

fn js_trim(s: &str) -> &str {
    s.trim_matches(is_js_whitespace)
}

fn js_lower(s: &str) -> String {
    s.to_lowercase()
}

/// `Number(string)`. Returns NaN for anything that is not a JavaScript StringNumericLiteral.
fn js_string_to_number(s: &str) -> f64 {
    let t = js_trim(s);
    if t.is_empty() {
        return 0.0;
    }
    if t == "Infinity" || t == "+Infinity" {
        return f64::INFINITY;
    }
    if t == "-Infinity" {
        return f64::NEG_INFINITY;
    }
    let lower_hex = t.len() > 2 && (t.starts_with("0x") || t.starts_with("0X"));
    if lower_hex {
        let digits = &t[2..];
        if digits.chars().all(|c| c.is_ascii_hexdigit()) {
            let mut value = 0.0f64;
            for c in digits.chars() {
                value = value * 16.0 + c.to_digit(16).unwrap_or(0) as f64;
            }
            return value;
        }
        return f64::NAN;
    }
    if t.len() > 2 && (t.starts_with("0b") || t.starts_with("0B")) {
        let digits = &t[2..];
        if digits.chars().all(|c| c == '0' || c == '1') {
            let mut value = 0.0f64;
            for c in digits.chars() {
                value = value * 2.0 + if c == '1' { 1.0 } else { 0.0 };
            }
            return value;
        }
        return f64::NAN;
    }
    if t.len() > 2 && (t.starts_with("0o") || t.starts_with("0O")) {
        let digits = &t[2..];
        if digits.chars().all(|c| ('0'..='7').contains(&c)) {
            let mut value = 0.0f64;
            for c in digits.chars() {
                value = value * 8.0 + c.to_digit(8).unwrap_or(0) as f64;
            }
            return value;
        }
        return f64::NAN;
    }
    let b = t.as_bytes();
    let mut i = 0usize;
    if b[0] == b'+' || b[0] == b'-' {
        i = 1;
    }
    let mut digits = 0usize;
    while i < b.len() && b[i].is_ascii_digit() {
        i += 1;
        digits += 1;
    }
    if i < b.len() && b[i] == b'.' {
        i += 1;
        while i < b.len() && b[i].is_ascii_digit() {
            i += 1;
            digits += 1;
        }
    }
    if digits == 0 {
        return f64::NAN;
    }
    if i < b.len() && (b[i] == b'e' || b[i] == b'E') {
        let mut j = i + 1;
        if j < b.len() && (b[j] == b'+' || b[j] == b'-') {
            j += 1;
        }
        let before = j;
        while j < b.len() && b[j].is_ascii_digit() {
            j += 1;
        }
        if j == before {
            return f64::NAN;
        }
        i = j;
    }
    if i != b.len() {
        return f64::NAN;
    }
    t.parse::<f64>().unwrap_or(f64::NAN)
}

fn to_number(v: &Value) -> f64 {
    if is_undefined(v) {
        return f64::NAN;
    }
    match v {
        Value::Null => 0.0,
        Value::Bool(b) => {
            if *b {
                1.0
            } else {
                0.0
            }
        }
        Value::Number(n) => n.as_f64().unwrap_or(f64::NAN),
        Value::String(s) => js_string_to_number(s),
        Value::Array(_) => js_string_to_number(&js_to_string(v)),
        Value::Object(_) => {
            if let Some(x) = crate::js::as_number(v) {
                return x;
            }
            if let Some(s) = string_value(v) {
                return js_string_to_number(&s);
            }
            if let Some(Value::String(b)) = prop(v, "$bigint") {
                return js_string_to_number(b);
            }
            f64::NAN
        }
    }
}

fn to_number_opt(v: Option<&Value>) -> f64 {
    match v {
        Some(v) => to_number(v),
        None => f64::NAN,
    }
}

/// `normalizeFileName` / `normalizeModId`: `String(value ?? '').trim().toLowerCase()`.
fn normalize_file_name(v: Option<&Value>) -> String {
    let s = js_string_or_empty(v);
    js_lower(js_trim(&s))
}

fn normalize_mod_id(v: Option<&Value>) -> String {
    normalize_file_name(v)
}

fn cmp_utf16(a: &str, b: &str) -> Ordering {
    a.encode_utf16().cmp(b.encode_utf16())
}

fn js_str_lt(a: &str, b: &str) -> bool {
    cmp_utf16(a, b) == Ordering::Less
}

fn ordering_to_f64(o: Ordering) -> f64 {
    match o {
        Ordering::Less => -1.0,
        Ordering::Equal => 0.0,
        Ordering::Greater => 1.0,
    }
}

/// A reasonable ASCII approximation of `a.localeCompare(b)` under ICU's default collation:
/// compare case-insensitively (UTF-16 code units), then put lower case before upper case for
/// letters that differ only by case.
fn locale_compare(a: &str, b: &str) -> f64 {
    let la = js_lower(a);
    let lb = js_lower(b);
    let primary = cmp_utf16(&la, &lb);
    if primary != Ordering::Equal {
        return ordering_to_f64(primary);
    }
    if a == b {
        return 0.0;
    }
    let ca: Vec<char> = a.chars().collect();
    let cb: Vec<char> = b.chars().collect();
    for i in 0..ca.len().max(cb.len()) {
        match (ca.get(i), cb.get(i)) {
            (Some(x), Some(y)) => {
                if x == y {
                    continue;
                }
                if x.is_uppercase() != y.is_uppercase() {
                    return if x.is_uppercase() { 1.0 } else { -1.0 };
                }
                let xs: String = x.to_string();
                let ys: String = y.to_string();
                let c = cmp_utf16(&xs, &ys);
                if c != Ordering::Equal {
                    return ordering_to_f64(c);
                }
            }
            (Some(_), None) => return 1.0,
            (None, Some(_)) => return -1.0,
            (None, None) => break,
        }
    }
    0.0
}

// ---------------------------------------------------------------------------------------------
// mod-compat: version tokens, Fabric predicates, Maven ranges.
// ---------------------------------------------------------------------------------------------

#[derive(Clone, Debug, PartialEq)]
enum VersionToken {
    Num(f64),
    Word(String),
}

fn is_prerelease(word: &str) -> bool {
    matches!(
        word,
        "alpha" | "beta" | "milestone" | "rc" | "snapshot" | "pre" | "preview" | "dev"
    )
}

fn qualifier_rank(word: &str) -> Option<i32> {
    match word {
        "alpha" => Some(0),
        "beta" => Some(1),
        "milestone" => Some(2),
        "rc" => Some(3),
        "snapshot" | "pre" | "preview" => Some(4),
        "dev" => Some(5),
        "ga" | "final" | "release" => Some(8),
        "sp" => Some(10),
        _ => None,
    }
}

fn compare_qualifier(left: &str, right: &str) -> f64 {
    match (qualifier_rank(left), qualifier_rank(right)) {
        (Some(l), Some(r)) => (l - r) as f64,
        (Some(_), None) => -1.0,
        (None, Some(_)) => 1.0,
        (None, None) => ordering_to_f64(cmp_utf16(left, right)),
    }
}

fn compare_version_tokens(left: &[VersionToken], right: &[VersionToken]) -> f64 {
    let length = left.len().max(right.len());
    for index in 0..length {
        let a = left.get(index);
        let b = right.get(index);
        match (a, b) {
            (None, None) => return 0.0,
            (Some(VersionToken::Num(x)), Some(VersionToken::Num(y))) => {
                if x != y {
                    return x - y;
                }
                continue;
            }
            (None, Some(VersionToken::Num(y))) => {
                if *y != 0.0 {
                    return -1.0;
                }
                continue;
            }
            (None, Some(VersionToken::Word(w))) => {
                return if is_prerelease(w) { 1.0 } else { -1.0 };
            }
            (Some(VersionToken::Num(x)), None) => {
                if *x != 0.0 {
                    return 1.0;
                }
                continue;
            }
            (Some(VersionToken::Word(w)), None) => {
                return if is_prerelease(w) { -1.0 } else { 1.0 };
            }
            (Some(VersionToken::Num(_)), Some(VersionToken::Word(w))) => {
                return if is_prerelease(w) { 1.0 } else { -1.0 };
            }
            (Some(VersionToken::Word(w)), Some(VersionToken::Num(_))) => {
                return if is_prerelease(w) { -1.0 } else { 1.0 };
            }
            (Some(VersionToken::Word(x)), Some(VersionToken::Word(y))) => {
                if x != y {
                    return compare_qualifier(x, y);
                }
                continue;
            }
        }
    }
    0.0
}

fn strip_plus_suffix(text: &str) -> String {
    if let Some(pos) = text.find('+') {
        let rest = &text[pos + 1..];
        if !rest
            .chars()
            .any(|c| matches!(c, '\n' | '\r' | '\u{2028}' | '\u{2029}'))
        {
            return text[..pos].to_string();
        }
    }
    text.to_string()
}

fn strip_v_prefix(mut text: String, allow_upper: bool) -> String {
    let mut it = text.chars();
    if let Some(first) = it.next()
        && (first == 'v' || (allow_upper && first == 'V'))
        && it.next().is_some_and(|c| c.is_ascii_digit())
    {
        text.remove(0);
    }
    text
}

fn version_tokens_text(text: &str) -> Option<Vec<VersionToken>> {
    let lower = js_lower(js_trim(text));
    let text = strip_v_prefix(strip_plus_suffix(&lower), false);
    if text.is_empty() {
        return None;
    }
    let chars: Vec<char> = text.chars().collect();
    let mut tokens: Vec<VersionToken> = Vec::new();
    let mut has_num = false;
    let mut i = 0usize;
    while i < chars.len() {
        if chars[i].is_ascii_digit() {
            let start = i;
            while i < chars.len() && chars[i].is_ascii_digit() {
                i += 1;
            }
            let digits: String = chars[start..i].iter().collect();
            let value = digits.parse::<f64>().unwrap_or(f64::INFINITY);
            tokens.push(VersionToken::Num(value));
            has_num = true;
        } else if chars[i].is_ascii_lowercase() {
            let start = i;
            while i < chars.len() && chars[i].is_ascii_lowercase() {
                i += 1;
            }
            tokens.push(VersionToken::Word(chars[start..i].iter().collect()));
        } else {
            i += 1;
        }
    }
    if !has_num {
        return None;
    }
    Some(tokens)
}

fn version_tokens(value: Option<&Value>) -> Option<Vec<VersionToken>> {
    let text = js_string_or_empty(value);
    version_tokens_text(&text)
}

fn starts_with_tokens(tokens: &[VersionToken], prefix: &[VersionToken]) -> bool {
    if prefix.len() > tokens.len() {
        return false;
    }
    prefix
        .iter()
        .enumerate()
        .all(|(index, token)| tokens.get(index) == Some(token))
}

fn leading_number_run(chars: &[char], at: usize) -> usize {
    let mut i = at;
    while i < chars.len() && chars[i].is_ascii_digit() {
        i += 1;
    }
    i
}

/// The numeric head `(\d+)(?:\.(\d+))?(?:\.(\d+))?` parsed the way the regex captures it.
fn numeric_head(chars: &[char]) -> Option<(f64, Option<f64>, Option<f64>)> {
    let first_end = leading_number_run(chars, 0);
    if first_end == 0 {
        return None;
    }
    let major: String = chars[..first_end].iter().collect();
    let major = major.parse::<f64>().unwrap_or(f64::INFINITY);
    let mut i = first_end;
    let mut minor: Option<f64> = None;
    if chars.get(i) == Some(&'.') {
        let end = leading_number_run(chars, i + 1);
        if end > i + 1 {
            let s: String = chars[i + 1..end].iter().collect();
            minor = Some(s.parse::<f64>().unwrap_or(f64::INFINITY));
            i = end;
        }
    }
    let mut patch: Option<f64> = None;
    if chars.get(i) == Some(&'.') {
        let end = leading_number_run(chars, i + 1);
        if end > i + 1 {
            let s: String = chars[i + 1..end].iter().collect();
            patch = Some(s.parse::<f64>().unwrap_or(f64::INFINITY));
        }
    }
    Some((major, minor, patch))
}

fn clean_bound(raw: &str) -> String {
    let trimmed = js_trim(raw).to_string();
    let clean = strip_plus_suffix(&trimmed);
    strip_v_prefix(clean, true)
}

fn caret_upper_bound(bound_raw: &str) -> Option<Vec<VersionToken>> {
    let clean = clean_bound(bound_raw);
    let chars: Vec<char> = clean.chars().collect();
    let (major, minor, patch) = numeric_head(&chars)?;
    let nums = if major > 0.0 || minor.is_none() {
        vec![major + 1.0, 0.0, 0.0]
    } else {
        let minor = minor.unwrap_or(0.0);
        if minor > 0.0 || patch.is_none() {
            vec![0.0, minor + 1.0, 0.0]
        } else {
            vec![0.0, 0.0, patch.unwrap_or(0.0) + 1.0]
        }
    };
    Some(nums.into_iter().map(VersionToken::Num).collect())
}

fn tilde_upper_bound(bound_raw: &str) -> Option<Vec<VersionToken>> {
    let clean = clean_bound(bound_raw);
    let chars: Vec<char> = clean.chars().collect();
    let (major, minor, _) = numeric_head(&chars)?;
    let nums = match minor {
        None => vec![major + 1.0, 0.0, 0.0],
        Some(minor) => vec![major, minor + 1.0, 0.0],
    };
    Some(nums.into_iter().map(VersionToken::Num).collect())
}

fn split_js_whitespace(s: &str) -> Vec<&str> {
    let mut out: Vec<&str> = Vec::new();
    let mut start: Option<usize> = None;
    for (i, c) in s.char_indices() {
        if is_js_whitespace(c) {
            if let Some(st) = start.take() {
                out.push(&s[st..i]);
            }
        } else if start.is_none() {
            start = Some(i);
        }
    }
    if let Some(st) = start {
        out.push(&s[st..]);
    }
    out
}

fn evaluate_fabric_clause(clause: &str, actual: &[VersionToken]) -> &'static str {
    let raw = js_trim(clause);
    if raw.is_empty() || raw == "*" {
        return "ok";
    }
    let mut unknown = false;
    for term in split_js_whitespace(raw) {
        if term == "*" {
            continue;
        }
        let mut op: Option<&str> = None;
        let mut bound = term;
        for candidate in [">=", "<=", ">", "<", "=", "^", "~"] {
            if term.len() > candidate.len() && term.starts_with(candidate) {
                op = Some(candidate);
                bound = &term[candidate.len()..];
                break;
            }
        }
        if op.is_none() {
            let first = bound.chars().next().unwrap_or('\0');
            if !(first.is_ascii_digit() || first == 'v' || first == 'V') {
                unknown = true;
                continue;
            }
        }
        let operator = op.unwrap_or("=");
        if bound.chars().any(|c| c == 'x' || c == 'X' || c == '*') {
            if operator != "=" {
                unknown = true;
                continue;
            }
            let stripped: String = bound
                .chars()
                .filter(|c| !matches!(c, 'x' | 'X' | '*'))
                .collect();
            let prefix = match version_tokens_text(&stripped) {
                Some(p) => p,
                None => {
                    unknown = true;
                    continue;
                }
            };
            if !starts_with_tokens(actual, &prefix) {
                return "incompatible";
            }
            continue;
        }
        let bound_tokens = match version_tokens_text(bound) {
            Some(b) => b,
            None => {
                unknown = true;
                continue;
            }
        };
        match operator {
            "^" => {
                let upper = match caret_upper_bound(bound) {
                    Some(u) => u,
                    None => {
                        unknown = true;
                        continue;
                    }
                };
                if compare_version_tokens(actual, &bound_tokens) < 0.0
                    || compare_version_tokens(actual, &upper) >= 0.0
                {
                    return "incompatible";
                }
            }
            "~" => {
                let upper = match tilde_upper_bound(bound) {
                    Some(u) => u,
                    None => {
                        unknown = true;
                        continue;
                    }
                };
                if compare_version_tokens(actual, &bound_tokens) < 0.0
                    || compare_version_tokens(actual, &upper) >= 0.0
                {
                    return "incompatible";
                }
            }
            _ => {
                let comparison = compare_version_tokens(actual, &bound_tokens);
                let matches = match operator {
                    ">=" => comparison >= 0.0,
                    "<=" => comparison <= 0.0,
                    ">" => comparison > 0.0,
                    "<" => comparison < 0.0,
                    "=" => comparison == 0.0,
                    _ => {
                        unknown = true;
                        continue;
                    }
                };
                if !matches {
                    return "incompatible";
                }
            }
        }
    }
    if unknown { "unknown" } else { "ok" }
}

fn evaluate_fabric_predicate(predicate: Option<&Value>, version: Option<&Value>) -> &'static str {
    let actual = match version_tokens(version) {
        Some(v) => v,
        None => return "unknown",
    };
    let raw = js_string_or_empty(predicate);
    let raw = js_trim(&raw);
    if raw.is_empty() || raw == "*" {
        return "ok";
    }
    let mut clauses: Vec<&str> = Vec::new();
    for part in raw.split("||") {
        let trimmed = js_trim(part);
        if !trimmed.is_empty() {
            clauses.push(trimmed);
        }
    }
    if clauses.is_empty() {
        return "ok";
    }
    let mut saw_unknown = false;
    for clause in clauses {
        let result = evaluate_fabric_clause(clause, &actual);
        if result == "ok" {
            return "ok";
        }
        if result == "unknown" {
            saw_unknown = true;
        }
    }
    if saw_unknown {
        "unknown"
    } else {
        "incompatible"
    }
}

struct RangeInterval {
    open: char,
    close: char,
    content: String,
}

fn evaluate_version_range_text(raw_in: &str, version: Option<&Value>) -> &'static str {
    let raw_owned = js_trim(raw_in).to_string();
    let raw = raw_owned.as_str();
    if raw.is_empty() || raw == "*" {
        return "ok";
    }
    if raw.contains("NOT-COMPATIBLE") {
        return "incompatible";
    }
    let version_parts = match version_tokens(version) {
        Some(v) => v,
        None => return "unknown",
    };
    let normalized: String = raw.chars().filter(|c| !is_js_whitespace(*c)).collect();
    let chars: Vec<char> = normalized.chars().collect();
    if chars.first().is_none_or(|c| *c != '[' && *c != '(') {
        let exact = match version_tokens_text(&normalized) {
            Some(e) => e,
            None => return "unknown",
        };
        return if compare_version_tokens(&version_parts, &exact) == 0.0 {
            "ok"
        } else {
            "incompatible"
        };
    }
    let mut ranges: Vec<RangeInterval> = Vec::new();
    let mut position = 0usize;
    while position < chars.len() {
        if chars[position] == ',' {
            position += 1;
            continue;
        }
        let open = chars[position];
        if open != '[' && open != '(' {
            return "unknown";
        }
        let mut end = position + 1;
        while end < chars.len() && chars[end] != ')' && chars[end] != ']' {
            end += 1;
        }
        if end >= chars.len() {
            return "unknown";
        }
        let content: String = chars[position + 1..end].iter().collect();
        if content.chars().any(|c| matches!(c, '[' | ']' | '(' | ')')) {
            return "unknown";
        }
        ranges.push(RangeInterval {
            open,
            close: chars[end],
            content,
        });
        position = end + 1;
    }
    if ranges.is_empty() {
        return "unknown";
    }
    let mut unknown = false;
    for interval in &ranges {
        let parts: Vec<&str> = interval.content.split(',').collect();
        if parts.len() == 1 {
            let exact = match version_tokens_text(parts[0]) {
                Some(e) => e,
                None => {
                    unknown = true;
                    continue;
                }
            };
            if interval.open == '['
                && interval.close == ']'
                && compare_version_tokens(&version_parts, &exact) == 0.0
            {
                return "ok";
            }
            continue;
        }
        if parts.len() != 2 {
            unknown = true;
            continue;
        }
        let lower_raw = js_trim(parts[0]);
        let upper_raw = js_trim(parts[1]);
        let lower = if lower_raw.is_empty() {
            None
        } else {
            match version_tokens_text(lower_raw) {
                Some(v) => Some(v),
                None => {
                    unknown = true;
                    continue;
                }
            }
        };
        let upper = if upper_raw.is_empty() {
            None
        } else {
            match version_tokens_text(upper_raw) {
                Some(v) => Some(v),
                None => {
                    unknown = true;
                    continue;
                }
            }
        };
        let mut inside = true;
        if let Some(lower) = &lower {
            let comparison = compare_version_tokens(&version_parts, lower);
            if comparison < 0.0 || (comparison == 0.0 && interval.open == '(') {
                inside = false;
            }
        }
        if inside && let Some(upper) = &upper {
            let comparison = compare_version_tokens(&version_parts, upper);
            if comparison > 0.0 || (comparison == 0.0 && interval.close == ')') {
                inside = false;
            }
        }
        if inside {
            return "ok";
        }
    }
    if unknown { "unknown" } else { "incompatible" }
}

fn evaluate_version_range(range: Option<&Value>, version: Option<&Value>) -> &'static str {
    let raw = js_string_or_empty(range);
    evaluate_version_range_text(&raw, version)
}

fn is_conflict_dependency(dependency: &Value) -> bool {
    truthy_opt(prop(dependency, "conflict"))
        || js_string_or_empty(prop(dependency, "versionRange")).contains("NOT-COMPATIBLE")
}

fn dependency_evaluation(dependency: &Value, version: Option<&Value>) -> &'static str {
    if matches!(prop(dependency, "ecosystem"), Some(Value::String(s)) if s == "fabric") {
        let result = evaluate_fabric_predicate(prop(dependency, "versionRange"), version);
        if truthy_opt(prop(dependency, "conflict")) {
            return if result == "ok" { "incompatible" } else { "ok" };
        }
        return result;
    }
    if is_conflict_dependency(dependency) {
        if matches!(prop(dependency, "conflictType"), Some(Value::String(s)) if s == "neoforge-incompatible")
        {
            let range = js_trim(&js_string_or_empty(prop(dependency, "versionRange"))).to_string();
            if range.is_empty() || range == "*" {
                return "incompatible";
            }
            let eval_res = evaluate_version_range_text(&range, version);
            if eval_res == "ok" {
                return "incompatible";
            }
            if eval_res == "incompatible" {
                return "ok";
            }
            return "unknown";
        }
        return if evaluate_version_range(prop(dependency, "versionRange"), version)
            == "incompatible"
        {
            "incompatible"
        } else {
            "unknown"
        };
    }
    evaluate_version_range(prop(dependency, "versionRange"), version)
}

fn type_error(message: impl Into<String>) -> String {
    format!("TypeError: {}", message.into())
}

/// `for (const x of value ?? [])` for the value shapes that occur here: arrays iterate, strings
/// iterate characters (which carry no properties the solver reads, so they contribute nothing),
/// and anything else throws `TypeError` like JavaScript.
fn iterate_loose<'a>(v: Option<&'a Value>, what: &str) -> Result<Vec<&'a Value>, String> {
    match v {
        None => Ok(Vec::new()),
        Some(v) if is_nullish(v) => Ok(Vec::new()),
        Some(Value::Array(items)) => Ok(items.iter().collect()),
        Some(Value::String(_)) => Ok(Vec::new()),
        Some(Value::Object(_)) => Err(type_error(format!("{what} is not iterable"))),
        Some(_) => Err(type_error(format!("{what} is not iterable"))),
    }
}

/// `for (const x of value)` (no `?? []`): a missing or nullish value throws.
fn iterate_strict<'a>(v: Option<&'a Value>, what: &str) -> Result<Vec<&'a Value>, String> {
    match v {
        Some(Value::Array(items)) => Ok(items.iter().collect()),
        Some(Value::String(_)) => Ok(Vec::new()),
        _ => Err(type_error(format!("{what} is not iterable"))),
    }
}

// ---------------------------------------------------------------------------------------------
// collectIssues / newModCompatibilityIssues / annotationIssues / defaultEvaluateIssues.
// ---------------------------------------------------------------------------------------------

#[derive(Clone, PartialEq, Eq, Hash, Debug)]
enum JsKey {
    Undefined,
    Null,
    Bool(bool),
    Num(u64),
    Str(String),
    Other(String),
}

fn number_key(x: f64) -> u64 {
    if x.is_nan() {
        0x7ff8_0000_0000_0000
    } else if x == 0.0 {
        0
    } else {
        x.to_bits()
    }
}

fn js_key(v: Option<&Value>) -> JsKey {
    match v {
        None => JsKey::Undefined,
        Some(v) => {
            if is_undefined(v) {
                return JsKey::Undefined;
            }
            match v {
                Value::Null => JsKey::Null,
                Value::Bool(b) => JsKey::Bool(*b),
                Value::Number(n) => JsKey::Num(number_key(n.as_f64().unwrap_or(f64::NAN))),
                Value::String(s) => JsKey::Str(s.clone()),
                Value::Object(_) => {
                    if let Some(x) = crate::js::as_number(v) {
                        return JsKey::Num(number_key(x));
                    }
                    if let Some(s) = string_value(v) {
                        return JsKey::Str(s);
                    }
                    JsKey::Other(format!("{v:?}"))
                }
                Value::Array(_) => JsKey::Other(format!("{v:?}")),
            }
        }
    }
}

fn strict_eq(a: Option<&Value>, b: Option<&Value>) -> bool {
    match (a, b) {
        (None, None) => true,
        (None, Some(v)) | (Some(v), None) => is_undefined(v),
        (Some(a), Some(b)) => {
            let au = is_undefined(a);
            let bu = is_undefined(b);
            if au || bu {
                return au && bu;
            }
            match (a, b) {
                (Value::Null, Value::Null) => true,
                (Value::Bool(x), Value::Bool(y)) => x == y,
                (Value::String(x), Value::String(y)) => x == y,
                (Value::Number(x), Value::Number(y)) => {
                    x.as_f64().unwrap_or(f64::NAN) == y.as_f64().unwrap_or(f64::NAN)
                }
                (Value::Object(_), Value::Object(_)) => {
                    if let (Some(x), Some(y)) = (crate::js::as_number(a), crate::js::as_number(b)) {
                        return x == y;
                    }
                    if let (Some(x), Some(y)) = (string_value(a), string_value(b))
                        && crate::js::string_units(a).is_some()
                        && crate::js::string_units(b).is_some()
                    {
                        return x == y;
                    }
                    std::ptr::eq(a, b)
                }
                (Value::Array(_), Value::Array(_)) => std::ptr::eq(a, b),
                _ => false,
            }
        }
    }
}

struct ModEntry<'a> {
    value: &'a Value,
    file_name: Option<&'a Value>,
}

fn env_mod_id(v: Option<&Value>) -> bool {
    matches!(
        v,
        Some(Value::String(s)) if matches!(s.as_str(), "minecraft" | "forge" | "neoforge" | "fabric" | "fabricloader" | "fabric-loader" | "quilt_loader" | "quilt-loader" | "java")
    )
}

fn requester_version(info: &Value, owner: Option<&Value>) -> Value {
    let mods = match prop(info, "mods") {
        Some(Value::Array(a)) => a,
        _ => return Value::String(String::new()),
    };
    for m in mods {
        if strict_eq(prop(m, "id"), owner) {
            let version = prop(m, "version");
            return match version {
                Some(v) if !is_nullish(v) => v.clone(),
                _ => Value::String(String::new()),
            };
        }
    }
    Value::String(String::new())
}

fn formatted_ecosystem(dependency: &Value) -> String {
    let ecosystem = prop(dependency, "ecosystem");
    match ecosystem {
        Some(v) if !is_nullish(v) => js_to_string(v),
        _ => "forge".to_string(),
    }
}

fn collect_issues<'a>(infos: &[&'a Value]) -> Result<Vec<Value>, String> {
    let mut issues: Vec<Value> = Vec::new();
    let mut by_id: Vec<(JsKey, Option<&'a Value>, Vec<ModEntry<'a>>)> = Vec::new();
    let mut by_id_index: HashMap<JsKey, usize> = HashMap::new();
    for info in infos {
        if is_nullish(info) {
            return Err(type_error(
                "Cannot read properties of null (reading 'mods')",
            ));
        }
        let mods_v = prop(info, "mods");
        let mods = iterate_strict(mods_v, "info.mods")?;
        for m in mods {
            if is_nullish(m) {
                return Err(type_error("Cannot read properties of null (reading 'id')"));
            }
            let id_v = prop(m, "id");
            let key = js_key(id_v);
            let idx = match by_id_index.get(&key) {
                Some(idx) => *idx,
                None => {
                    let idx = by_id.len();
                    by_id_index.insert(key.clone(), idx);
                    by_id.push((key, id_v, Vec::new()));
                    idx
                }
            };
            by_id[idx].2.push(ModEntry {
                value: m,
                file_name: prop(info, "fileName"),
            });
        }
    }
    for (key, id_v, versions) in &by_id {
        let top: Vec<&ModEntry> = versions
            .iter()
            .filter(|entry| !truthy_opt(prop(entry.value, "nested")))
            .collect();
        if top.len() > 1 {
            let files = Value::Array(
                top.iter()
                    .map(|entry| clone_or_undefined(entry.file_name))
                    .collect(),
            );
            issues.push(obj(vec![
                ("kind", Value::String("duplicate".to_string())),
                ("modId", clone_or_undefined(*id_v)),
                ("files", files),
                (
                    "signature",
                    Value::String(format!("duplicate|{}", js_string_of(*id_v))),
                ),
            ]));
        }
        let _ = key;
    }
    for info in infos {
        if is_nullish(info) {
            return Err(type_error(
                "Cannot read properties of null (reading 'mods')",
            ));
        }
        let mods = iterate_strict(prop(info, "mods"), "info.mods")?;
        let mut owners: Vec<JsKey> = Vec::new();
        for m in &mods {
            if is_nullish(m) {
                return Err(type_error("Cannot read properties of null (reading 'id')"));
            }
            let k = js_key(prop(m, "id"));
            if !owners.contains(&k) {
                owners.push(k);
            }
        }
        let deps = iterate_strict(prop(info, "dependencies"), "info.dependencies")?;
        for dependency in deps {
            if is_nullish(dependency) {
                return Err(type_error(
                    "Cannot read properties of null (reading 'owner')",
                ));
            }
            let owner_v = prop(dependency, "owner");
            if !owners.contains(&js_key(owner_v)) {
                continue;
            }
            let dep_modid_v = prop(dependency, "modId");
            let dep_modid_key = js_key(dep_modid_v);
            let installed_idx = by_id_index.get(&dep_modid_key).copied();
            let Some(installed_idx) = installed_idx else {
                if !truthy_opt(prop(dependency, "mandatory"))
                    || is_conflict_dependency(dependency)
                    || env_mod_id(dep_modid_v)
                {
                    continue;
                }
                issues.push(obj(vec![
                    ("kind", Value::String("missing-dependency".to_string())),
                    ("requester", clone_or_undefined(owner_v)),
                    ("requesterVersion", requester_version(info, owner_v)),
                    ("dependency", clone_or_undefined(dep_modid_v)),
                    (
                        "requiredRange",
                        clone_or_undefined(prop(dependency, "versionRange")),
                    ),
                    (
                        "signature",
                        Value::String(format!(
                            "missing|{}|{}|{}|{}",
                            js_string_of(owner_v),
                            js_string_of(dep_modid_v),
                            formatted_ecosystem(dependency),
                            js_string_of(prop(dependency, "versionRange"))
                        )),
                    ),
                ]));
                continue;
            };
            let installed = &by_id[installed_idx].2;
            let is_conflict = is_conflict_dependency(dependency);
            let evaluated: Vec<(&ModEntry, &'static str)> = installed
                .iter()
                .map(|actual| {
                    (
                        actual,
                        dependency_evaluation(dependency, prop(actual.value, "version")),
                    )
                })
                .collect();
            if !is_conflict {
                if evaluated
                    .iter()
                    .any(|(_, result)| *result == "ok" || *result == "unknown")
                {
                    continue;
                }
                let primary = evaluated
                    .iter()
                    .find(|(actual, _)| !truthy_opt(prop(actual.value, "nested")))
                    .or_else(|| evaluated.first());
                let Some(entry) = primary else {
                    continue;
                };
                let primary = entry.0;
                if entry.1 != "incompatible" {
                    continue;
                }
                issues.push(obj(vec![
                    ("kind", Value::String("dependency".to_string())),
                    ("requester", clone_or_undefined(owner_v)),
                    ("requesterVersion", requester_version(info, owner_v)),
                    ("dependency", clone_or_undefined(dep_modid_v)),
                    (
                        "actualVersion",
                        clone_or_undefined(prop(primary.value, "version")),
                    ),
                    (
                        "requiredRange",
                        clone_or_undefined(prop(dependency, "versionRange")),
                    ),
                    ("installedFile", clone_or_undefined(primary.file_name)),
                    (
                        "signature",
                        Value::String(format!(
                            "dependency|{}|{}|{}|{}",
                            js_string_of(owner_v),
                            js_string_of(dep_modid_v),
                            formatted_ecosystem(dependency),
                            js_string_of(prop(dependency, "versionRange"))
                        )),
                    ),
                ]));
            } else {
                let hit = evaluated
                    .iter()
                    .find(|(actual, result)| {
                        *result == "incompatible" && !truthy_opt(prop(actual.value, "nested"))
                    })
                    .or_else(|| {
                        evaluated
                            .iter()
                            .find(|(_, result)| *result == "incompatible")
                    });
                let Some(entry) = hit else {
                    continue;
                };
                let hit = entry.0;
                issues.push(obj(vec![
                    ("kind", Value::String("conflict".to_string())),
                    ("requester", clone_or_undefined(owner_v)),
                    ("requesterVersion", requester_version(info, owner_v)),
                    ("dependency", clone_or_undefined(dep_modid_v)),
                    (
                        "actualVersion",
                        clone_or_undefined(prop(hit.value, "version")),
                    ),
                    (
                        "requiredRange",
                        clone_or_undefined(prop(dependency, "versionRange")),
                    ),
                    ("installedFile", clone_or_undefined(hit.file_name)),
                    (
                        "signature",
                        Value::String(format!(
                            "conflict|{}|{}|{}|{}",
                            js_string_of(owner_v),
                            js_string_of(dep_modid_v),
                            formatted_ecosystem(dependency),
                            js_string_of(prop(dependency, "versionRange"))
                        )),
                    ),
                ]));
            }
        }
    }
    Ok(issues)
}

fn new_mod_compatibility_issues(
    before_infos: &[&Value],
    after_infos: &[&Value],
) -> Result<Vec<Value>, String> {
    let before = collect_issues(before_infos)?;
    let before_signatures: HashSet<String> = before
        .iter()
        .filter_map(|issue| match prop(issue, "signature") {
            Some(Value::String(s)) => Some(s.clone()),
            _ => None,
        })
        .collect();
    let after = collect_issues(after_infos)?;
    Ok(after
        .into_iter()
        .filter(|issue| match prop(issue, "signature") {
            Some(Value::String(s)) => !before_signatures.contains(s),
            _ => true,
        })
        .collect())
}

fn annotation_issues(infos: &[&Value]) -> Result<Vec<Value>, String> {
    let mut out: Vec<Value> = Vec::new();
    for info in infos {
        let mismatches =
            iterate_strict(prop(info, "annotationMismatches"), "annotationMismatches")?;
        for mismatch in mismatches {
            let annotation_id = prop(mismatch, "annotationId");
            out.push(obj(vec![
                ("kind", Value::String("annotation".to_string())),
                ("fileName", clone_or_undefined(prop(info, "fileName"))),
                ("annotationId", clone_or_undefined(annotation_id)),
                (
                    "declaredIds",
                    clone_or_undefined(prop(mismatch, "declaredIds")),
                ),
                (
                    "signature",
                    Value::String(format!(
                        "annotation|{}|{}",
                        js_string_of(prop(info, "fileName")),
                        js_string_of(annotation_id)
                    )),
                ),
            ]));
        }
    }
    Ok(out)
}

fn default_evaluate_issues<'a>(
    before_infos: &'a [Value],
    after_infos: &[&'a Value],
    added_infos: &[&'a Value],
) -> Result<Vec<Value>, String> {
    let before_refs: Vec<&Value> = before_infos.iter().collect();
    let mut issues = new_mod_compatibility_issues(&before_refs, after_infos)?;
    let mut with_annotations: Vec<&'a Value> = Vec::new();
    for info in added_infos {
        if let Some(Value::Array(list)) = prop(info, "annotationMismatches")
            && !list.is_empty()
        {
            with_annotations.push(info);
        }
    }
    if !with_annotations.is_empty() {
        let meta = annotation_issues(&with_annotations)?;
        if !meta.is_empty() {
            issues.extend(meta);
        }
    }
    Ok(issues)
}

// ---------------------------------------------------------------------------------------------
// normalizeItems / buildAfterInfos / buildInteractionComponents.
// ---------------------------------------------------------------------------------------------

struct Candidate {
    version_id: String,
    version_number: Value,
    rank: f64,
    infos: Vec<Value>,
    replaced_file_names: Vec<String>,
    raw: Value,
    candidate_index: usize,
}

struct NormalizedItem {
    id: String,
    title: String,
    current_file_names: Vec<String>,
    candidates: Vec<Candidate>,
    was_capped: bool,
}

fn dedupe_strings(items: impl Iterator<Item = String>) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    let mut seen: HashSet<String> = HashSet::new();
    for s in items {
        if s.is_empty() {
            continue;
        }
        if seen.insert(s.clone()) {
            out.push(s);
        }
    }
    out
}

fn array_at(v: Option<&Value>) -> &[Value] {
    match v {
        Some(Value::Array(items)) => items.as_slice(),
        _ => &[],
    }
}

fn normalize_items(
    items_value: Option<&Value>,
    max_candidates_per_item: f64,
) -> Vec<NormalizedItem> {
    let items: &[Value] = array_at(items_value);
    let mut out: Vec<NormalizedItem> = Vec::with_capacity(items.len());
    for (original_index, item) in items.iter().enumerate() {
        let id_raw = prop(item, "id");
        let id = match id_raw {
            Some(v) if !is_nullish(v) => js_to_string(v),
            _ => format!("item-{original_index}"),
        };
        let title = match prop(item, "title") {
            Some(v) if !is_nullish(v) => js_to_string(v),
            _ => id.clone(),
        };
        let current_version_id = match prop(item, "currentVersionId") {
            Some(v) if !is_nullish(v) => Some(js_to_string(v)),
            _ => None,
        };
        let current_file_names = dedupe_strings(
            array_at(prop(item, "currentFileNames"))
                .iter()
                .map(|v| normalize_file_name(Some(v))),
        );
        let mut seen_versions: HashSet<String> = HashSet::new();
        let mut filtered: Vec<Candidate> = Vec::new();
        let raw_candidates = array_at(prop(item, "candidates"));
        for candidate in raw_candidates {
            if !is_truthy(candidate) || js_typeof(candidate) != "object" {
                continue;
            }
            let version_id_raw = prop(candidate, "versionId");
            let version_id = match version_id_raw {
                Some(v) if !is_nullish(v) => js_to_string(v),
                _ => continue,
            };
            if version_id.is_empty() {
                continue;
            }
            if let Some(current) = &current_version_id
                && &version_id == current
            {
                continue;
            }
            if seen_versions.contains(&version_id) {
                continue;
            }
            seen_versions.insert(version_id.clone());
            let infos: Vec<Value> = match prop(candidate, "infos") {
                Some(Value::Array(list)) => list.iter().filter(|v| is_truthy(v)).cloned().collect(),
                _ => match prop(candidate, "info") {
                    Some(info) if is_truthy(info) => vec![info.clone()],
                    _ => Vec::new(),
                },
            };
            let replaced_source: Vec<Value> = match prop(candidate, "replacedFileNames") {
                Some(Value::Array(list)) => list.clone(),
                _ => current_file_names
                    .iter()
                    .map(|s| Value::String(s.clone()))
                    .collect(),
            };
            let replaced_file_names =
                dedupe_strings(replaced_source.iter().map(|v| normalize_file_name(Some(v))));
            let rank_number = to_number_opt(prop(candidate, "rank"));
            let rank = if rank_number.is_finite() {
                rank_number
            } else {
                filtered.len() as f64
            };
            let version_number = match prop(candidate, "versionNumber") {
                Some(v) if !is_nullish(v) => v.clone(),
                _ => Value::Null,
            };
            filtered.push(Candidate {
                version_id,
                version_number,
                rank,
                infos,
                replaced_file_names,
                raw: candidate.clone(),
                candidate_index: 0,
            });
        }
        crate::js::sort(&mut filtered, |a, b| {
            let diff = a.rank - b.rank;
            if diff != 0.0 {
                diff
            } else {
                locale_compare(&a.version_id, &b.version_id)
            }
        });
        let total = filtered.len();
        let cap = if max_candidates_per_item >= total as f64 {
            total
        } else {
            max_candidates_per_item as usize
        };
        let was_capped = (total as f64) > max_candidates_per_item;
        let mut candidates: Vec<Candidate> = Vec::with_capacity(cap.min(total));
        for (index, mut candidate) in filtered.into_iter().take(cap).enumerate() {
            candidate.candidate_index = index;
            candidates.push(candidate);
        }
        out.push(NormalizedItem {
            id,
            title,
            current_file_names,
            candidates,
            was_capped,
        });
    }
    out
}

fn build_after_infos<'a>(
    base_infos: &'a [Value],
    candidates: &[&'a Candidate],
) -> (Vec<&'a Value>, Vec<&'a Value>) {
    let mut replaced: HashSet<String> = HashSet::new();
    let mut added: Vec<&'a Value> = Vec::new();
    for candidate in candidates {
        for file_name in &candidate.replaced_file_names {
            replaced.insert(file_name.clone());
        }
        for info in &candidate.infos {
            added.push(info);
        }
    }
    let mut after: Vec<&'a Value> = base_infos
        .iter()
        .filter(|info| !replaced.contains(&normalize_file_name(prop(info, "fileName"))))
        .collect();
    after.extend(added.iter().copied());
    (after, added)
}

fn extract_mod_ids(infos: &[&Value]) -> Result<(HashSet<String>, HashSet<String>), String> {
    let mut provided: HashSet<String> = HashSet::new();
    let mut referenced: HashSet<String> = HashSet::new();
    for info in infos {
        if !is_truthy(info) || js_typeof(info) != "object" {
            continue;
        }
        let mods = iterate_loose(prop(info, "mods"), "info.mods")?;
        for m in mods {
            let left = prop(m, "id");
            let chosen = match left {
                Some(v) if !is_nullish(v) => Some(v),
                _ => match prop(m, "modId") {
                    Some(v) if !is_nullish(v) => Some(v),
                    _ => None,
                },
            };
            let id = normalize_mod_id(chosen);
            if !id.is_empty() {
                provided.insert(id);
            }
        }
        let deps = iterate_loose(prop(info, "dependencies"), "info.dependencies")?;
        for dep in deps {
            let id = normalize_mod_id(prop(dep, "modId"));
            if !id.is_empty() {
                referenced.insert(id);
            }
            let owner_choice = match prop(dep, "owner") {
                Some(v) if !is_nullish(v) => Some(v),
                _ => match prop(dep, "sourceModId") {
                    Some(v) if !is_nullish(v) => Some(v),
                    _ => None,
                },
            };
            let owner = normalize_mod_id(owner_choice);
            if !owner.is_empty() {
                referenced.insert(owner);
            }
        }
    }
    Ok((provided, referenced))
}

fn build_interaction_components(
    items: &[NormalizedItem],
    base_infos: &[Value],
) -> Result<Vec<Vec<usize>>, String> {
    let n = items.len();
    if n <= 1 {
        return Ok(if n == 1 { vec![vec![0]] } else { Vec::new() });
    }
    let mut base_by_file: HashMap<String, Vec<&Value>> = HashMap::new();
    for info in base_infos {
        let key = normalize_file_name(prop(info, "fileName"));
        if key.is_empty() {
            continue;
        }
        base_by_file.entry(key).or_default().push(info);
    }
    struct Profile {
        provided: HashSet<String>,
        referenced: HashSet<String>,
        files: HashSet<String>,
    }
    let mut profiles: Vec<Profile> = Vec::with_capacity(n);
    for item in items {
        let mut provided: HashSet<String> = HashSet::new();
        let mut referenced: HashSet<String> = HashSet::new();
        let mut files: HashSet<String> = item.current_file_names.iter().cloned().collect();
        for file_name in &item.current_file_names {
            if let Some(infos) = base_by_file.get(file_name) {
                for info in infos {
                    let (p, r) = extract_mod_ids(&[info])?;
                    provided.extend(p);
                    referenced.extend(r);
                }
            }
        }
        for candidate in &item.candidates {
            for file_name in &candidate.replaced_file_names {
                files.insert(file_name.clone());
            }
            for info in &candidate.infos {
                let file_name = normalize_file_name(prop(info, "fileName"));
                if !file_name.is_empty() {
                    files.insert(file_name);
                }
            }
            let refs: Vec<&Value> = candidate.infos.iter().collect();
            let (p, r) = extract_mod_ids(&refs)?;
            provided.extend(p);
            referenced.extend(r);
        }
        profiles.push(Profile {
            provided,
            referenced,
            files,
        });
    }
    let mut parent: Vec<usize> = (0..n).collect();
    fn find(parent: &mut [usize], x: usize) -> usize {
        let mut root = x;
        while parent[root] != root {
            root = parent[root];
        }
        let mut cur = x;
        while parent[cur] != root {
            let next = parent[cur];
            parent[cur] = root;
            cur = next;
        }
        root
    }
    for i in 0..n {
        for j in (i + 1)..n {
            let a = &profiles[i];
            let b = &profiles[j];
            let mut connected = a.files.iter().any(|f| b.files.contains(f));
            if !connected {
                connected = a
                    .provided
                    .iter()
                    .any(|id| b.provided.contains(id) || b.referenced.contains(id));
            }
            if !connected {
                connected = b.provided.iter().any(|id| a.referenced.contains(id));
            }
            if connected {
                let ra = find(&mut parent, i);
                let rb = find(&mut parent, j);
                if ra != rb {
                    parent[rb] = ra;
                }
            }
        }
    }
    let mut groups: Vec<(usize, Vec<usize>)> = Vec::new();
    for i in 0..n {
        let root = find(&mut parent, i);
        if let Some(group) = groups.iter_mut().find(|(r, _)| *r == root) {
            group.1.push(i);
        } else {
            groups.push((root, vec![i]));
        }
    }
    Ok(groups.into_iter().map(|(_, v)| v).collect())
}

// ---------------------------------------------------------------------------------------------
// The bounded backtracking solver.
// ---------------------------------------------------------------------------------------------

struct Limits {
    max_candidates_per_item: f64,
    max_states: f64,
    max_depth: f64,
    time_budget_ms: f64,
}

struct Budget {
    visited_states: u64,
    pruned_branches: u64,
    timed_out: bool,
    limit_reached: bool,
}

fn budget_expired(budget: &mut Budget, limits: &Limits, start: Instant) -> bool {
    if budget.visited_states as f64 >= limits.max_states {
        budget.limit_reached = true;
        return true;
    }
    if start.elapsed().as_secs_f64() * 1000.0 >= limits.time_budget_ms {
        budget.timed_out = true;
        budget.limit_reached = true;
        return true;
    }
    false
}

#[derive(Default)]
struct OrderedMap<V> {
    entries: Vec<(String, V)>,
}

impl<V> OrderedMap<V> {
    fn new() -> Self {
        Self {
            entries: Vec::new(),
        }
    }
    fn set(&mut self, key: String, value: V) {
        if let Some(entry) = self.entries.iter_mut().find(|(k, _)| *k == key) {
            entry.1 = value;
        } else {
            self.entries.push((key, value));
        }
    }
    fn get(&self, key: &str) -> Option<&V> {
        self.entries.iter().find(|(k, _)| k == key).map(|(_, v)| v)
    }
    fn into_entries(self) -> Vec<(String, V)> {
        self.entries
    }
}

fn assignment_signature(items: &[&NormalizedItem], chosen: &[i32]) -> String {
    let mut parts: Vec<String> = Vec::new();
    for (i, item) in items.iter().enumerate() {
        let idx = chosen.get(i).copied().unwrap_or(-1);
        if idx >= 0 {
            let candidate = &item.candidates[idx as usize];
            parts.push(format!("{}={}", item.id, candidate.version_id));
        }
    }
    crate::js::sort(&mut parts, |a, b| ordering_to_f64(cmp_utf16(a, b)));
    parts.join("|")
}

struct Best {
    chosen: Vec<i32>,
    updated_count: usize,
    rank_penalty: usize,
    signature: String,
}

fn is_better_solution(
    candidate_count: usize,
    candidate_penalty: usize,
    candidate_sig: &str,
    best: &Best,
) -> bool {
    if candidate_count != best.updated_count {
        return candidate_count > best.updated_count;
    }
    if candidate_penalty != best.rank_penalty {
        return candidate_penalty < best.rank_penalty;
    }
    js_str_lt(candidate_sig, &best.signature)
}

fn can_future_items_fix_issues(issues: &[Value], remaining: &HashSet<String>) -> bool {
    for issue in issues {
        let mut involved: Vec<String> = Vec::new();
        for key in ["dependency", "requester", "modId"] {
            let id = normalize_mod_id(prop(issue, key));
            if !id.is_empty() {
                involved.push(id);
            }
        }
        if involved.is_empty() {
            return false;
        }
        if !involved.iter().any(|id| remaining.contains(id)) {
            return false;
        }
    }
    true
}

fn evaluate_choice<'a>(
    base_infos: &'a [Value],
    ordered: &[&'a NormalizedItem],
    chosen: &[i32],
) -> Result<Vec<Value>, String> {
    let mut picks: Vec<&'a Candidate> = Vec::new();
    for (i, item) in ordered.iter().enumerate() {
        let idx = chosen.get(i).copied().unwrap_or(-1);
        if idx >= 0 {
            picks.push(&item.candidates[idx as usize]);
        }
    }
    let (after, added) = build_after_infos(base_infos, &picks);
    default_evaluate_issues(base_infos, &after, &added)
}

struct ComponentSolver<'a, 'b> {
    ordered: Vec<&'a NormalizedItem>,
    base_infos: &'a [Value],
    suffix_provided: Vec<HashSet<String>>,
    limits: &'b Limits,
    start: Instant,
    budget: &'b mut Budget,
    search_count: usize,
    best: Best,
    current: Vec<i32>,
}

impl<'a, 'b> ComponentSolver<'a, 'b> {
    fn evaluate(&self, chosen: &[i32]) -> Result<Vec<Value>, String> {
        evaluate_choice(self.base_infos, &self.ordered, chosen)
    }

    fn dfs(
        &mut self,
        depth: usize,
        updated_count: usize,
        rank_penalty: usize,
    ) -> Result<(), String> {
        if budget_expired(self.budget, self.limits, self.start) {
            return Ok(());
        }
        let remaining = self.search_count - depth;
        let max_possible_updates = updated_count + remaining;
        if max_possible_updates < self.best.updated_count {
            self.budget.pruned_branches += 1;
            return Ok(());
        }
        if max_possible_updates == self.best.updated_count && rank_penalty > self.best.rank_penalty
        {
            self.budget.pruned_branches += 1;
            return Ok(());
        }
        if depth == self.search_count {
            self.budget.visited_states += 1;
            let issues = self.evaluate(&self.current)?;
            if issues.is_empty() {
                let sig = assignment_signature(&self.ordered[..self.search_count], &self.current);
                if is_better_solution(updated_count, rank_penalty, &sig, &self.best) {
                    self.best = Best {
                        chosen: self.current.clone(),
                        updated_count,
                        rank_penalty,
                        signature: sig,
                    };
                }
            }
            return Ok(());
        }
        let candidate_len = self.ordered[depth].candidates.len();
        for cand_idx in 0..candidate_len {
            if budget_expired(self.budget, self.limits, self.start) {
                return Ok(());
            }
            self.current[depth] = cand_idx as i32;
            if depth + 1 < self.search_count {
                self.budget.visited_states += 1;
                let partial_issues = self.evaluate(&self.current[..depth + 1])?;
                if !partial_issues.is_empty() {
                    let child_suffix = self.suffix_provided[depth + 1].clone();
                    if !can_future_items_fix_issues(&partial_issues, &child_suffix) {
                        self.budget.pruned_branches += 1;
                        self.current[depth] = -1;
                        continue;
                    }
                }
            }
            self.dfs(depth + 1, updated_count + 1, rank_penalty + cand_idx)?;
            self.current[depth] = -1;
        }
        if !budget_expired(self.budget, self.limits, self.start) {
            self.current[depth] = -1;
            self.dfs(depth + 1, updated_count, rank_penalty)?;
        }
        Ok(())
    }
}

fn solve_component<'a>(
    component_items: Vec<&'a NormalizedItem>,
    base_infos: &'a [Value],
    limits: &Limits,
    start: Instant,
    budget: &mut Budget,
) -> Result<OrderedMap<Option<&'a Candidate>>, String> {
    let n = component_items.len();
    let mut ordered = component_items;
    crate::js::sort(&mut ordered, |a, b| locale_compare(&a.id, &b.id));

    let mut item_provided: Vec<HashSet<String>> = Vec::with_capacity(n);
    for item in &ordered {
        let mut set: HashSet<String> = HashSet::new();
        for candidate in &item.candidates {
            let refs: Vec<&Value> = candidate.infos.iter().collect();
            let (provided, _) = extract_mod_ids(&refs)?;
            set.extend(provided);
        }
        for info in base_infos {
            if item
                .current_file_names
                .contains(&normalize_file_name(prop(info, "fileName")))
            {
                let (provided, _) = extract_mod_ids(&[info])?;
                set.extend(provided);
            }
        }
        item_provided.push(set);
    }
    let mut suffix_provided: Vec<HashSet<String>> = vec![HashSet::new(); n + 1];
    for i in (0..n).rev() {
        let mut next = suffix_provided[i + 1].clone();
        for id in &item_provided[i] {
            next.insert(id.clone());
        }
        suffix_provided[i] = next;
    }

    let all_newest: Vec<i32> = ordered
        .iter()
        .map(|item| if item.candidates.is_empty() { -1 } else { 0 })
        .collect();
    let all_newest_count = all_newest.iter().filter(|idx| **idx >= 0).count();
    if all_newest_count > 0 && !budget_expired(budget, limits, start) {
        budget.visited_states += 1;
        let issues = evaluate_choice(base_infos, &ordered, &all_newest)?;
        if issues.is_empty() {
            let mut result: OrderedMap<Option<&'a Candidate>> = OrderedMap::new();
            for i in 0..n {
                let picked = if all_newest[i] >= 0 {
                    Some(&ordered[i].candidates[0])
                } else {
                    None
                };
                result.set(ordered[i].id.clone(), picked);
            }
            return Ok(result);
        }
    }

    let search_count = if (n as f64) <= limits.max_depth {
        n
    } else {
        limits.max_depth as usize
    };
    if (n as f64) > limits.max_depth {
        budget.limit_reached = true;
    }

    let (best_chosen, ordered) = {
        let mut solver = ComponentSolver {
            ordered,
            base_infos,
            suffix_provided,
            limits,
            start,
            budget,
            search_count,
            best: Best {
                chosen: vec![-1; search_count],
                updated_count: 0,
                rank_penalty: 0,
                signature: String::new(),
            },
            current: vec![-1; search_count],
        };
        solver.dfs(0, 0, 0)?;
        let chosen = solver.best.chosen.clone();
        (chosen, solver.ordered)
    };

    let mut result: OrderedMap<Option<&'a Candidate>> = OrderedMap::new();
    for i in 0..search_count {
        let picked = if best_chosen[i] >= 0 {
            Some(&ordered[i].candidates[best_chosen[i] as usize])
        } else {
            None
        };
        result.set(ordered[i].id.clone(), picked);
    }

    if search_count < n {
        let mut running: Vec<&'a Candidate> = Vec::new();
        for (i, chosen) in best_chosen.iter().enumerate().take(search_count) {
            if *chosen >= 0 {
                running.push(&ordered[i].candidates[*chosen as usize]);
            }
        }
        for item in ordered.iter().skip(search_count).copied() {
            let mut picked: Option<&'a Candidate> = None;
            for candidate in &item.candidates {
                if budget_expired(budget, limits, start) {
                    break;
                }
                budget.visited_states += 1;
                let mut pairs: Vec<&'a Candidate> = running.clone();
                pairs.push(candidate);
                let (after, added) = build_after_infos(base_infos, &pairs);
                let issues = default_evaluate_issues(base_infos, &after, &added)?;
                if issues.is_empty() {
                    picked = Some(candidate);
                    running.push(candidate);
                    break;
                }
            }
            result.set(item.id.clone(), picked);
        }
    }

    Ok(result)
}

fn obj(entries: Vec<(&str, Value)>) -> Value {
    let mut m = Map::new();
    for (key, value) in entries {
        m.insert(key.to_string(), value);
    }
    Value::Object(m)
}

fn normalize_limit(value: Option<&Value>, fallback: f64) -> f64 {
    let numeric = to_number_opt(value);
    if !numeric.is_finite() || numeric < 1.0 {
        fallback
    } else {
        numeric.floor()
    }
}

fn solve_mod_updates_impl(options: &Value, start: Instant) -> Result<Value, String> {
    let base_infos: &[Value] = match prop(options, "baseInfos") {
        Some(Value::Array(items)) => items.as_slice(),
        _ => &[],
    };
    let limits_prop = prop(options, "limits");
    let limits_value = |key: &str| -> Option<&Value> {
        match limits_prop {
            Some(v) if !is_nullish(v) => prop(v, key),
            _ => None,
        }
    };
    let limits = Limits {
        max_candidates_per_item: normalize_limit(limits_value("maxCandidatesPerItem"), 5.0),
        max_states: normalize_limit(limits_value("maxStates"), 2500.0),
        max_depth: normalize_limit(limits_value("maxDepth"), 24.0),
        time_budget_ms: normalize_limit(limits_value("timeBudgetMs"), 1500.0),
    };
    let normalized_items = normalize_items(prop(options, "items"), limits.max_candidates_per_item);
    let mut budget = Budget {
        visited_states: 0,
        pruned_branches: 0,
        timed_out: false,
        limit_reached: normalized_items.iter().any(|item| item.was_capped),
    };
    let mut components = build_interaction_components(&normalized_items, base_infos)?;
    crate::js::sort(&mut components, |a, b| a.len() as f64 - b.len() as f64);

    let mut chosen_by_id: OrderedMap<Option<&Candidate>> = OrderedMap::new();
    for component_indices in &components {
        let component_items: Vec<&NormalizedItem> = component_indices
            .iter()
            .map(|index| &normalized_items[*index])
            .collect();
        let component_result =
            solve_component(component_items, base_infos, &limits, start, &mut budget)?;
        for (id, candidate) in component_result.into_entries() {
            chosen_by_id.set(id, candidate);
        }
    }

    let mut final_pairs: Vec<&Candidate> = Vec::new();
    let mut selected: Vec<Value> = Vec::new();
    for item in &normalized_items {
        let picked = chosen_by_id.get(&item.id).copied().flatten();
        if let Some(picked) = picked {
            final_pairs.push(picked);
            selected.push(obj(vec![
                ("id", Value::String(item.id.clone())),
                ("title", Value::String(item.title.clone())),
                ("versionId", Value::String(picked.version_id.clone())),
                ("versionNumber", picked.version_number.clone()),
                ("candidateIndex", Value::from(picked.candidate_index as u64)),
                ("candidate", picked.raw.clone()),
            ]));
        }
    }

    let mut deferred: Vec<Value> = Vec::new();
    for item in &normalized_items {
        if chosen_by_id.get(&item.id).copied().flatten().is_some() {
            continue;
        }
        let mut issues: Vec<Value> = Vec::new();
        let mut reason = "no-distinct-candidate".to_string();
        if !item.candidates.is_empty() {
            let probe = &item.candidates[0];
            let mut pairs: Vec<&Candidate> = final_pairs.clone();
            pairs.push(probe);
            let (after, added) = build_after_infos(base_infos, &pairs);
            issues = default_evaluate_issues(base_infos, &after, &added)?;
            reason = if issues.is_empty() && budget.limit_reached {
                "budget-exhausted".to_string()
            } else {
                "incompatible".to_string()
            };
        }
        deferred.push(obj(vec![
            ("id", Value::String(item.id.clone())),
            ("title", Value::String(item.title.clone())),
            ("reason", Value::String(reason)),
            ("issues", Value::Array(issues)),
            (
                "triedCandidates",
                Value::Array(
                    item.candidates
                        .iter()
                        .map(|c| Value::String(c.version_id.clone()))
                        .collect(),
                ),
            ),
        ]));
    }

    let stats = obj(vec![
        ("visitedStates", Value::from(budget.visited_states)),
        ("prunedBranches", Value::from(budget.pruned_branches)),
        ("componentsSolved", Value::from(components.len() as u64)),
        ("timedOut", Value::Bool(budget.timed_out)),
        ("limitReached", Value::Bool(budget.limit_reached)),
    ]);
    Ok(obj(vec![
        ("selected", Value::Array(selected)),
        ("deferred", Value::Array(deferred)),
        ("stats", stats),
    ]))
}

/// Port of `solveModUpdatesCore` (`lib/update-solver.js:571`).
pub fn solve_mod_updates_core(options: serde_json::Value) -> Result<serde_json::Value, String> {
    if options.is_null() {
        return Err("TypeError: Cannot read properties of null (reading 'baseInfos')".to_string());
    }
    let normalized = if is_undefined(&options) {
        Value::Object(Map::new())
    } else {
        options
    };
    solve_mod_updates_impl(&normalized, Instant::now())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn compare(left: &str, right: &str) -> f64 {
        let a = version_tokens_text(left).expect("left tokens");
        let b = version_tokens_text(right).expect("right tokens");
        compare_version_tokens(&a, &b)
    }

    #[test]
    fn version_comparison_orders_numeric_and_prerelease_tokens() {
        assert!(compare("1.20.1", "1.20.0") > 0.0);
        assert!(compare("1.2.0-beta", "1.2.0") < 0.0);
        assert_eq!(compare("1.2", "1.2.0"), 0.0);
        assert!(compare("0.9", "1.0") < 0.0);
    }

    #[test]
    fn fabric_predicate_handles_comparators_or_and_carets() {
        assert_eq!(
            evaluate_fabric_predicate(Some(&json!(">=1.20.1 <1.21")), Some(&json!("1.20.4"))),
            "ok"
        );
        assert_eq!(
            evaluate_fabric_predicate(Some(&json!(">=1.20.1 <1.21")), Some(&json!("1.21.0"))),
            "incompatible"
        );
        assert_eq!(
            evaluate_fabric_predicate(Some(&json!("1.19.x || ^2.0")), Some(&json!("2.1.3"))),
            "ok"
        );
        assert_eq!(
            evaluate_fabric_predicate(Some(&json!("*")), Some(&json!("0.0.1"))),
            "ok"
        );
    }

    #[test]
    fn maven_interval_ranges_respect_open_and_closed_bounds() {
        assert_eq!(
            evaluate_version_range_text("[1.2,1.5)", Some(&json!("1.4.9"))),
            "ok"
        );
        assert_eq!(
            evaluate_version_range_text("[1.2,1.5)", Some(&json!("1.5.0"))),
            "incompatible"
        );
        assert_eq!(
            evaluate_version_range_text("(1.2,1.5]", Some(&json!("1.2.0"))),
            "incompatible"
        );
        assert_eq!(
            evaluate_version_range_text("[1.2,1.5)", Some(&json!("1.2.0"))),
            "ok"
        );
        assert_eq!(
            evaluate_version_range_text("[1.0]", Some(&json!("1.0.0"))),
            "ok"
        );
    }

    #[test]
    fn null_options_throw_like_the_javascript_core() {
        let error = solve_mod_updates_core(Value::Null).expect_err("null must fail");
        assert!(error.contains("Cannot read properties of null (reading 'baseInfos')"));
    }

    #[test]
    fn undefined_options_return_the_empty_result() {
        let result = solve_mod_updates_core(json!({ "$undefined": true })).unwrap();
        assert_eq!(result["selected"], json!([]));
        assert_eq!(result["deferred"], json!([]));
        assert_eq!(result["stats"]["visitedStates"], json!(0));
        assert_eq!(result["stats"]["componentsSolved"], json!(0));
    }

    fn mod_info(file_name: &str, mod_id: &str, version: &str) -> Value {
        json!({
            "fileName": file_name,
            "mods": [{ "id": mod_id, "version": version, "nested": false }],
            "dependencies": [],
            "annotationMismatches": []
        })
    }

    #[test]
    fn solver_picks_the_newest_compatible_candidate_and_defers_the_rest() {
        let mut a_two = mod_info("a-2.jar", "a", "2.0.0");
        a_two["dependencies"] = json!([{
            "owner": "a", "modId": "b", "mandatory": true,
            "versionRange": ">=2.0.0", "ecosystem": "forge"
        }]);
        let mut a_one_five = mod_info("a-1.5.jar", "a", "1.5.0");
        a_one_five["dependencies"] = json!([{
            "owner": "a", "modId": "b", "mandatory": true,
            "versionRange": ">=1.0.0", "ecosystem": "forge"
        }]);
        let mut c_two = mod_info("c-2.jar", "c", "2.0.0");
        c_two["dependencies"] = json!([{
            "owner": "c", "modId": "never-installed", "mandatory": true,
            "versionRange": "*", "ecosystem": "forge"
        }]);
        let options = json!({
            "baseInfos": [
                mod_info("a-1.jar", "a", "1.0.0"),
                mod_info("b-1.jar", "b", "1.0.0")
            ],
            "items": [
                {
                    "id": "a", "title": "Mod A", "currentVersionId": "1.0.0",
                    "currentFileNames": ["a-1.jar"],
                    "candidates": [
                        { "versionId": "2.0.0", "versionNumber": "2.0.0", "info": a_two },
                        { "versionId": "1.5.0", "versionNumber": "1.5.0", "info": a_one_five }
                    ]
                },
                {
                    "id": "c", "title": "Mod C", "currentVersionId": "1.0.0",
                    "currentFileNames": ["c-1.jar"],
                    "candidates": [
                        { "versionId": "2.0.0", "versionNumber": "2.0.0", "info": c_two }
                    ]
                }
            ]
        });
        let result = solve_mod_updates_core(options).unwrap();
        assert_eq!(result["selected"].as_array().unwrap().len(), 1);
        assert_eq!(result["selected"][0]["id"], json!("a"));
        assert_eq!(result["selected"][0]["versionId"], json!("1.5.0"));
        assert_eq!(result["selected"][0]["title"], json!("Mod A"));
        let deferred = result["deferred"].as_array().unwrap();
        assert_eq!(deferred.len(), 1);
        assert_eq!(deferred[0]["id"], json!("c"));
        assert_eq!(deferred[0]["reason"], json!("incompatible"));
        assert_eq!(
            deferred[0]["issues"][0]["kind"],
            json!("missing-dependency")
        );
        assert_eq!(result["stats"]["componentsSolved"], json!(2));
    }
}
