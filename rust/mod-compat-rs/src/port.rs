//! The Rust port of lib/mod-compat.js.

#![forbid(unsafe_code)]

use crate::js;
use serde_json::{Map, Value};

// ---------------------------------------------------------------------------
// JavaScript value helpers (the bridged parameters are untyped JSON values).
// ---------------------------------------------------------------------------

fn is_undef(v: &Value) -> bool {
    js::is_undefined(v)
}

fn is_js_space(c: char) -> bool {
    matches!(
        c,
        '\u{0009}'
            | '\u{000A}'
            | '\u{000B}'
            | '\u{000C}'
            | '\u{000D}'
            | ' '
            | '\u{00A0}'
            | '\u{1680}'
            | '\u{2000}'
            ..='\u{200A}'
                | '\u{2028}'
                | '\u{2029}'
                | '\u{202F}'
                | '\u{205F}'
                | '\u{3000}'
                | '\u{FEFF}'
    )
}

fn js_trim(s: &str) -> &str {
    s.trim_matches(is_js_space)
}

fn js_to_string(v: &Value) -> String {
    if is_undef(v) {
        return "undefined".to_string();
    }
    if let Some(n) = js::as_number(v) {
        return js::number_to_string(n);
    }
    match v {
        Value::Null => "null".to_string(),
        Value::Bool(b) => b.to_string(),
        Value::Number(_) => String::new(),
        Value::String(s) => s.clone(),
        Value::Array(items) => {
            let mut parts: Vec<String> = Vec::with_capacity(items.len());
            for item in items {
                if item.is_null() || is_undef(item) {
                    parts.push(String::new());
                } else {
                    parts.push(js_to_string(item));
                }
            }
            parts.join(",")
        }
        Value::Object(_) => "[object Object]".to_string(),
    }
}

/// JS String(value ?? '').
fn js_coalesce(v: Option<&Value>) -> String {
    match v {
        None => String::new(),
        Some(x) if x.is_null() || is_undef(x) => String::new(),
        Some(x) => js_to_string(x),
    }
}

/// JS template-literal interpolation of value (undefined prints as "undefined").
fn js_template(v: Option<&Value>) -> String {
    match v {
        None => "undefined".to_string(),
        Some(x) => js_to_string(x),
    }
}

fn opt_owned(v: Option<&Value>) -> Option<Value> {
    match v {
        None => None,
        Some(x) if is_undef(x) => None,
        Some(x) => Some(x.clone()),
    }
}

fn truthy(v: Option<&Value>) -> bool {
    match v {
        None => false,
        Some(x) => {
            if is_undef(x) {
                return false;
            }
            if let Some(f) = js::as_number(x) {
                return f != 0.0 && !f.is_nan();
            }
            match x {
                Value::Null => false,
                Value::Bool(b) => *b,
                Value::String(s) => !s.is_empty(),
                _ => true,
            }
        }
    }
}

/// Property read with the JS TypeError for null/undefined receivers.
fn get_prop<'a>(v: &'a Value, key: &str) -> Result<Option<&'a Value>, String> {
    if is_undef(v) {
        return Err(format!(
            "TypeError: Cannot read properties of undefined (reading '{key}')"
        ));
    }
    match v {
        Value::Null => Err(format!(
            "TypeError: Cannot read properties of null (reading '{key}')"
        )),
        Value::Object(map) => Ok(map.get(key).filter(|x| !is_undef(x))),
        _ => Ok(None),
    }
}

// ---------------------------------------------------------------------------
// TOML metadata parser
// ---------------------------------------------------------------------------

fn strip_inline_comment(line: &str) -> String {
    let mut end = line.len();
    let mut quote: Option<char> = None;
    let mut chars = line.char_indices();
    while let Some((i, c)) = chars.next() {
        if let Some(q) = quote {
            if c == '\\' && q == '"' {
                chars.next();
            } else if c == q {
                quote = None;
            }
        } else if c == '"' || c == '\'' {
            quote = Some(c);
        } else if c == '#' {
            end = i;
            break;
        }
    }
    line[..end].to_string()
}

fn json_parse_string(text: &str) -> Option<String> {
    match serde_json::from_str::<Value>(text) {
        Ok(Value::String(s)) => Some(s),
        _ => None,
    }
}

fn strip_toml_quotes(value: &str) -> String {
    let text = js_trim(value);
    if text.encode_utf16().count() >= 2 && text.starts_with('"') && text.ends_with('"') {
        if let Some(parsed) = json_parse_string(text) {
            return parsed;
        }
        return text[1..text.len() - 1].to_string();
    }
    if text.encode_utf16().count() >= 2 && text.starts_with('\'') && text.ends_with('\'') {
        return text[1..text.len() - 1].to_string();
    }
    text.to_string()
}

fn js_number(text: &str) -> f64 {
    if text.is_empty() {
        return 0.0;
    }
    if text == "Infinity" || text == "+Infinity" {
        return f64::INFINITY;
    }
    if text == "-Infinity" {
        return f64::NEG_INFINITY;
    }
    let bytes = text.as_bytes();
    if bytes.len() > 2 && bytes[0] == b'0' {
        let base: u32 = match bytes[1] {
            b'x' | b'X' => 16,
            b'b' | b'B' => 2,
            b'o' | b'O' => 8,
            _ => 0,
        };
        if base != 0 {
            let digits = &text[2..];
            let mut value = 0.0f64;
            for c in digits.chars() {
                match c.to_digit(base) {
                    Some(d) => value = value * f64::from(base) + f64::from(d),
                    None => return f64::NAN,
                }
            }
            return value;
        }
    }
    let unsigned = match text.strip_prefix('+') {
        Some(rest) => rest,
        None => match text.strip_prefix('-') {
            Some(rest) => rest,
            None => text,
        },
    };
    if unsigned.is_empty() {
        return f64::NAN;
    }
    let mantissa = match unsigned.find(['e', 'E']) {
        Some(pos) => {
            let exponent = &unsigned[pos + 1..];
            let digits = exponent
                .strip_prefix('+')
                .or_else(|| exponent.strip_prefix('-'))
                .unwrap_or(exponent);
            if digits.is_empty() || !digits.bytes().all(|b| b.is_ascii_digit()) {
                return f64::NAN;
            }
            &unsigned[..pos]
        }
        None => unsigned,
    };
    let (int_part, frac_part) = match mantissa.split_once('.') {
        Some((a, b)) => (a, Some(b)),
        None => (mantissa, None),
    };
    if int_part.is_empty() && frac_part.is_none() {
        return f64::NAN;
    }
    if !int_part.bytes().all(|b| b.is_ascii_digit()) {
        return f64::NAN;
    }
    if let Some(frac) = frac_part {
        if !frac.bytes().all(|b| b.is_ascii_digit()) {
            return f64::NAN;
        }
        if int_part.is_empty() && frac.is_empty() {
            return f64::NAN;
        }
    }
    text.parse::<f64>().unwrap_or(f64::NAN)
}

fn parsed_number_value(n: f64) -> Value {
    js::number(n)
}

fn parse_toml_scalar(raw: &str) -> Value {
    let text = js_trim(raw);
    if text == "true" {
        return Value::Bool(true);
    }
    if text == "false" {
        return Value::Bool(false);
    }
    if text.starts_with('"') || text.starts_with('\'') {
        return Value::String(strip_toml_quotes(text));
    }
    let numeric = js_number(text);
    if numeric.is_finite() && !text.is_empty() {
        parsed_number_value(numeric)
    } else {
        Value::String(text.to_string())
    }
}

/// Port of parseForgeModsToml (lib/mod-compat.js:55).
pub fn parse_forge_mods_toml(text: Value) -> Result<Value, String> {
    let input = js_coalesce(Some(&text));
    let input = input.strip_prefix('\u{FEFF}').unwrap_or(&input);

    let mut mod_loader = String::new();
    let mut loader_version = String::new();
    let mut mods: Vec<Value> = Vec::new();
    let mut dependencies: Vec<Value> = Vec::new();

    #[derive(Clone, Copy)]
    enum Block {
        Mod(usize),
        Dep(usize),
    }
    let mut block: Option<Block> = None;
    let mut multiline: Option<String> = None;

    for raw_line in input.split('\n') {
        let mut line = raw_line.to_string();
        if let Some(delimiter) = multiline.clone() {
            match line.find(delimiter.as_str()) {
                Some(close) => {
                    line = line[close + delimiter.len()..].to_string();
                    multiline = None;
                }
                None => continue,
            }
        }
        let mut line = js_trim(&line).to_string();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        if line.starts_with("[[") {
            line = js_trim(&strip_inline_comment(&line)).to_string();
        }
        if line.starts_with("[[") && line.ends_with("]]") {
            let section = js_trim(&line[2..line.len() - 2]).to_string();
            block = None;
            if section == "mods" {
                mods.push(Value::Object(Map::new()));
                block = Some(Block::Mod(mods.len() - 1));
            } else if let Some(rest) = section.strip_prefix("dependencies.") {
                let mut map = Map::new();
                map.insert("owner".to_string(), Value::String(strip_toml_quotes(rest)));
                dependencies.push(Value::Object(map));
                block = Some(Block::Dep(dependencies.len() - 1));
            }
            continue;
        }
        if line.starts_with('[') {
            block = None;
            continue;
        }
        let equals = match line.find('=') {
            Some(i) => i,
            None => continue,
        };
        let key = js_trim(&line[..equals]).to_string();
        let mut value_raw = js_trim(&line[equals + 1..]).to_string();
        if value_raw.starts_with("'''") || value_raw.starts_with("\"\"\"") {
            let delimiter = value_raw[..3].to_string();
            let rest = value_raw[3..].to_string();
            match rest.find(delimiter.as_str()) {
                Some(close) => value_raw = rest[..close].to_string(),
                None => {
                    value_raw = rest;
                    multiline = Some(delimiter);
                }
            }
        } else {
            value_raw = js_trim(&strip_inline_comment(&value_raw)).to_string();
        }
        let value = parse_toml_scalar(&value_raw);
        match block {
            None => {
                if key == "modLoader" {
                    mod_loader = js_to_string(&value);
                } else if key == "loaderVersion" {
                    loader_version = js_to_string(&value);
                }
            }
            Some(Block::Mod(index)) => {
                if let Some(Value::Object(map)) = mods.get_mut(index) {
                    map.insert(key, value);
                }
            }
            Some(Block::Dep(index)) => {
                if let Some(Value::Object(map)) = dependencies.get_mut(index) {
                    map.insert(key, value);
                }
            }
        }
    }

    let mut result = Map::new();
    result.insert("modLoader".to_string(), Value::String(mod_loader));
    result.insert("loaderVersion".to_string(), Value::String(loader_version));
    result.insert("mods".to_string(), Value::Array(mods));
    result.insert("dependencies".to_string(), Value::Array(dependencies));
    Ok(Value::Object(result))
}

// ---------------------------------------------------------------------------
// Version tokenization and comparison
// ---------------------------------------------------------------------------

#[derive(Clone, Debug)]
enum Tok {
    Num(f64),
    Str(String),
}

fn strip_plus_meta(text: &str) -> String {
    let mut cut_from = 0usize;
    for (i, c) in text.char_indices() {
        if matches!(c, '\n' | '\r' | '\u{2028}' | '\u{2029}') {
            cut_from = i + c.len_utf8();
        }
    }
    match text[cut_from..].find('+') {
        Some(rel) => text[..cut_from + rel].to_string(),
        None => text.to_string(),
    }
}

fn strip_v_prefix(text: &str) -> &str {
    let bytes = text.as_bytes();
    if bytes.len() >= 2 && matches!(bytes[0], b'v' | b'V') && bytes[1].is_ascii_digit() {
        return &text[1..];
    }
    text
}

fn tokens_from_text(text: &str) -> Option<Vec<Tok>> {
    let lowered = js_trim(text).to_lowercase();
    let cut = strip_plus_meta(&lowered);
    let cleaned = strip_v_prefix(&cut);
    if cleaned.is_empty() {
        return None;
    }
    let mut raw: Vec<&str> = Vec::new();
    let bytes = cleaned.as_bytes();
    let mut i = 0usize;
    while i < bytes.len() {
        let b = bytes[i];
        if b.is_ascii_digit() {
            let start = i;
            while i < bytes.len() && bytes[i].is_ascii_digit() {
                i += 1;
            }
            raw.push(&cleaned[start..i]);
        } else if b.is_ascii_lowercase() {
            let start = i;
            while i < bytes.len() && bytes[i].is_ascii_lowercase() {
                i += 1;
            }
            raw.push(&cleaned[start..i]);
        } else {
            i += 1;
        }
    }
    if raw.is_empty() || !raw.iter().any(|t| t.bytes().all(|b| b.is_ascii_digit())) {
        return None;
    }
    let mut tokens = Vec::with_capacity(raw.len());
    for token in raw {
        if token.bytes().all(|b| b.is_ascii_digit()) {
            let n = token.parse::<f64>().unwrap_or(f64::INFINITY);
            tokens.push(Tok::Num(n));
        } else {
            tokens.push(Tok::Str(token.to_string()));
        }
    }
    Some(tokens)
}

fn tokens_of_value(v: &Value) -> Option<Vec<Tok>> {
    tokens_from_text(&js_coalesce(Some(v)))
}

fn tokens_of_opt(v: Option<&Value>) -> Option<Vec<Tok>> {
    tokens_from_text(&js_coalesce(v))
}

const PRERELEASE_QUALIFIERS: [&str; 8] = [
    "alpha",
    "beta",
    "milestone",
    "rc",
    "snapshot",
    "pre",
    "preview",
    "dev",
];

fn qualifier_rank(s: &str) -> Option<i32> {
    match s {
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

fn compare_qualifier(left: &str, right: &str) -> i32 {
    let left_rank = qualifier_rank(left);
    let right_rank = qualifier_rank(right);
    match (left_rank, right_rank) {
        (Some(a), Some(b)) => (a - b).signum(),
        (Some(_), None) => -1,
        (None, Some(_)) => 1,
        (None, None) => {
            if left < right {
                -1
            } else if left > right {
                1
            } else {
                0
            }
        }
    }
}

fn compare_version_tokens(left: &[Tok], right: &[Tok]) -> i32 {
    let length = left.len().max(right.len());
    for index in 0..length {
        let a = left.get(index);
        let b = right.get(index);
        match (a, b) {
            (None, None) => return 0,
            (Some(Tok::Num(x)), Some(Tok::Num(y))) => {
                if x != y {
                    return if x < y { -1 } else { 1 };
                }
                continue;
            }
            (None, Some(tb)) => match tb {
                Tok::Num(y) => {
                    if *y != 0.0 {
                        return -1;
                    }
                    continue;
                }
                Tok::Str(s) => {
                    return if PRERELEASE_QUALIFIERS.contains(&s.as_str()) {
                        1
                    } else {
                        -1
                    };
                }
            },
            (Some(ta), None) => match ta {
                Tok::Num(x) => {
                    if *x != 0.0 {
                        return 1;
                    }
                    continue;
                }
                Tok::Str(s) => {
                    return if PRERELEASE_QUALIFIERS.contains(&s.as_str()) {
                        -1
                    } else {
                        1
                    };
                }
            },
            (Some(Tok::Num(_)), Some(Tok::Str(s))) => {
                return if PRERELEASE_QUALIFIERS.contains(&s.as_str()) {
                    1
                } else {
                    -1
                };
            }
            (Some(Tok::Str(s)), Some(Tok::Num(_))) => {
                return if PRERELEASE_QUALIFIERS.contains(&s.as_str()) {
                    -1
                } else {
                    1
                };
            }
            (Some(Tok::Str(x)), Some(Tok::Str(y))) => {
                if x != y {
                    return compare_qualifier(x, y);
                }
            }
        }
    }
    0
}

/// Port of compareModVersions (lib/mod-compat.js:468).
pub fn compare_mod_versions(left: Value, right: Value) -> Result<Value, String> {
    let left_tokens = tokens_of_value(&left);
    let right_tokens = tokens_of_value(&right);
    let (Some(left_tokens), Some(right_tokens)) = (left_tokens, right_tokens) else {
        return Ok(Value::Null);
    };
    let diff = compare_version_tokens(&left_tokens, &right_tokens);
    let result = if diff < 0 {
        -1.0
    } else if diff > 0 {
        1.0
    } else {
        0.0
    };
    Ok(js::number(result))
}

fn starts_with_tokens(tokens: &[Tok], prefix: &[Tok]) -> bool {
    if prefix.len() > tokens.len() {
        return false;
    }
    for (index, item) in prefix.iter().enumerate() {
        let same = match (&tokens[index], item) {
            (Tok::Num(a), Tok::Num(b)) => a == b,
            (Tok::Str(a), Tok::Str(b)) => a == b,
            _ => false,
        };
        if !same {
            return false;
        }
    }
    true
}

fn parse_digits_at(s: &str, start: usize) -> Option<(f64, usize)> {
    let bytes = s.as_bytes();
    let mut i = start;
    while i < bytes.len() && bytes[i].is_ascii_digit() {
        i += 1;
    }
    if i == start {
        return None;
    }
    let value = s[start..i].parse::<f64>().unwrap_or(f64::INFINITY);
    Some((value, i))
}

fn clean_bound(raw: &str) -> String {
    let trimmed = js_trim(raw);
    let cut = strip_plus_meta(trimmed);
    strip_v_prefix(&cut).to_string()
}

fn caret_upper_bound(bound_raw: &str) -> Option<Vec<f64>> {
    let clean = clean_bound(bound_raw);
    let (major, mut index) = parse_digits_at(&clean, 0)?;
    let mut minor: Option<f64> = None;
    let mut patch: Option<f64> = None;
    if clean[index..].starts_with('.')
        && let Some((m, next)) = parse_digits_at(&clean, index + 1)
    {
        minor = Some(m);
        index = next;
        if clean[index..].starts_with('.')
            && let Some((p, _)) = parse_digits_at(&clean, index + 1)
        {
            patch = Some(p);
        }
    }
    if major > 0.0 || minor.is_none() {
        return Some(vec![major + 1.0, 0.0, 0.0]);
    }
    let minor_value = match minor {
        Some(m) => m,
        None => return Some(vec![major + 1.0, 0.0, 0.0]),
    };
    if minor_value > 0.0 || patch.is_none() {
        return Some(vec![0.0, minor_value + 1.0, 0.0]);
    }
    match patch {
        Some(p) => Some(vec![0.0, 0.0, p + 1.0]),
        None => Some(vec![0.0, minor_value + 1.0, 0.0]),
    }
}

fn tilde_upper_bound(bound_raw: &str) -> Option<Vec<f64>> {
    let clean = clean_bound(bound_raw);
    let (major, index) = parse_digits_at(&clean, 0)?;
    let mut minor: Option<f64> = None;
    if clean[index..].starts_with('.')
        && let Some((m, _)) = parse_digits_at(&clean, index + 1)
    {
        minor = Some(m);
    }
    match minor {
        Some(m) => Some(vec![major, m + 1.0, 0.0]),
        None => Some(vec![major + 1.0, 0.0, 0.0]),
    }
}

fn numeric_tokens(values: &[f64]) -> Vec<Tok> {
    values.iter().map(|v| Tok::Num(*v)).collect()
}

fn split_js_whitespace(s: &str) -> Vec<&str> {
    let mut out = Vec::new();
    let mut start: Option<usize> = None;
    for (i, c) in s.char_indices() {
        if is_js_space(c) {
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

fn split_fabric_term(term: &str) -> (Option<&str>, &str) {
    for op in [">=", "<=", ">", "<", "=", "^", "~"] {
        if let Some(rest) = term.strip_prefix(op)
            && !rest.is_empty()
        {
            return (Some(op), rest);
        }
    }
    (None, term)
}

fn evaluate_fabric_clause(clause: &str, actual: &[Tok]) -> &'static str {
    let raw = js_trim(clause);
    if raw.is_empty() || raw == "*" {
        return "ok";
    }
    let mut unknown = false;
    for term in split_js_whitespace(raw) {
        if term == "*" {
            continue;
        }
        let (operator, bound_raw) = split_fabric_term(term);
        let op_default = operator.unwrap_or("=");
        if operator.is_none() {
            let first = bound_raw.chars().next().unwrap_or('\0');
            if !(first.is_ascii_digit() || first == 'v' || first == 'V') {
                unknown = true;
                continue;
            }
        }
        if bound_raw.contains(['x', 'X', '*']) {
            if op_default != "=" {
                unknown = true;
                continue;
            }
            let replaced: String = bound_raw
                .chars()
                .filter(|c| !matches!(c, 'x' | 'X' | '*'))
                .collect();
            let prefix = match tokens_from_text(&replaced) {
                Some(t) => t,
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
        let bound = match tokens_from_text(bound_raw) {
            Some(t) => t,
            None => {
                unknown = true;
                continue;
            }
        };
        if op_default == "^" {
            let upper = match caret_upper_bound(bound_raw) {
                Some(u) => numeric_tokens(&u),
                None => {
                    unknown = true;
                    continue;
                }
            };
            if compare_version_tokens(actual, &bound) < 0
                || compare_version_tokens(actual, &upper) >= 0
            {
                return "incompatible";
            }
            continue;
        }
        if op_default == "~" {
            let upper = match tilde_upper_bound(bound_raw) {
                Some(u) => numeric_tokens(&u),
                None => {
                    unknown = true;
                    continue;
                }
            };
            if compare_version_tokens(actual, &bound) < 0
                || compare_version_tokens(actual, &upper) >= 0
            {
                return "incompatible";
            }
            continue;
        }
        let comparison = compare_version_tokens(actual, &bound);
        let matches = match op_default {
            ">=" => comparison >= 0,
            "<=" => comparison <= 0,
            ">" => comparison > 0,
            "<" => comparison < 0,
            "=" => comparison == 0,
            _ => {
                unknown = true;
                continue;
            }
        };
        if !matches {
            return "incompatible";
        }
    }
    if unknown { "unknown" } else { "ok" }
}

fn eval_fabric_predicate(predicate: Option<&Value>, version: Option<&Value>) -> &'static str {
    let actual = match tokens_of_opt(version) {
        Some(t) => t,
        None => return "unknown",
    };
    let raw = js_trim(&js_coalesce(predicate)).to_string();
    if raw.is_empty() || raw == "*" {
        return "ok";
    }
    let clauses: Vec<&str> = raw
        .split("||")
        .map(js_trim)
        .filter(|c| !c.is_empty())
        .collect();
    if clauses.is_empty() {
        return "ok";
    }
    let mut saw_unknown = false;
    for clause in clauses {
        match evaluate_fabric_clause(clause, &actual) {
            "ok" => return "ok",
            "unknown" => saw_unknown = true,
            _ => {}
        }
    }
    if saw_unknown {
        "unknown"
    } else {
        "incompatible"
    }
}

/// Port of evaluateFabricPredicate (lib/mod-compat.js:580).
pub fn evaluate_fabric_predicate(predicate: Value, version: Value) -> Result<Value, String> {
    Ok(Value::String(
        eval_fabric_predicate(Some(&predicate), Some(&version)).to_string(),
    ))
}

fn eval_version_range(range: Option<&Value>, version: Option<&Value>) -> &'static str {
    let raw = js_trim(&js_coalesce(range)).to_string();
    if raw.is_empty() || raw == "*" {
        return "ok";
    }
    if raw.contains("NOT-COMPATIBLE") {
        return "incompatible";
    }
    let version_parts = match tokens_of_opt(version) {
        Some(t) => t,
        None => return "unknown",
    };
    let normalized: String = raw.chars().filter(|c| !is_js_space(*c)).collect();
    let chars: Vec<char> = normalized.chars().collect();
    if chars.is_empty() {
        return "unknown";
    }
    if chars[0] != '[' && chars[0] != '(' {
        let exact = match tokens_from_text(&normalized) {
            Some(t) => t,
            None => return "unknown",
        };
        return if compare_version_tokens(&version_parts, &exact) == 0 {
            "ok"
        } else {
            "incompatible"
        };
    }
    let mut ranges: Vec<(char, char, String)> = Vec::new();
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
        ranges.push((open, chars[end], content));
        position = end + 1;
    }
    if ranges.is_empty() {
        return "unknown";
    }
    let mut unknown = false;
    for (open, close, content) in ranges {
        let parts: Vec<&str> = content.split(',').collect();
        if parts.len() == 1 {
            let exact = match tokens_from_text(parts[0]) {
                Some(t) => t,
                None => {
                    unknown = true;
                    continue;
                }
            };
            if open == '[' && close == ']' && compare_version_tokens(&version_parts, &exact) == 0 {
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
            tokens_from_text(lower_raw)
        };
        let upper = if upper_raw.is_empty() {
            None
        } else {
            tokens_from_text(upper_raw)
        };
        if (!lower_raw.is_empty() && lower.is_none()) || (!upper_raw.is_empty() && upper.is_none())
        {
            unknown = true;
            continue;
        }
        let mut inside = true;
        if let Some(lower_tokens) = &lower {
            let comparison = compare_version_tokens(&version_parts, lower_tokens);
            if comparison < 0 || (comparison == 0 && open == '(') {
                inside = false;
            }
        }
        if inside && let Some(upper_tokens) = &upper {
            let comparison = compare_version_tokens(&version_parts, upper_tokens);
            if comparison > 0 || (comparison == 0 && close == ')') {
                inside = false;
            }
        }
        if inside {
            return "ok";
        }
    }
    if unknown { "unknown" } else { "incompatible" }
}

/// Port of evaluateVersionRange (lib/mod-compat.js:600).
pub fn evaluate_version_range(range: Value, version: Value) -> Result<Value, String> {
    Ok(Value::String(
        eval_version_range(Some(&range), Some(&version)).to_string(),
    ))
}

// ---------------------------------------------------------------------------
// Compatibility issue collection
// ---------------------------------------------------------------------------

const ENVIRONMENT_MOD_IDS: [&str; 9] = [
    "minecraft",
    "forge",
    "neoforge",
    "fabric",
    "fabricloader",
    "fabric-loader",
    "quilt_loader",
    "quilt-loader",
    "java",
];

#[derive(Clone, Debug)]
enum Key {
    Undefined,
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Other(String),
}

fn key_of(v: Option<&Value>) -> Key {
    match v {
        None => Key::Undefined,
        Some(x) => {
            if is_undef(x) {
                return Key::Undefined;
            }
            if let Some(f) = js::as_number(x)
                && !matches!(x, Value::Number(_))
            {
                return Key::Num(f);
            }
            match x {
                Value::Null => Key::Null,
                Value::Bool(b) => Key::Bool(*b),
                Value::Number(n) => Key::Num(n.as_f64().unwrap_or(f64::NAN)),
                Value::String(s) => Key::Str(s.clone()),
                _ => Key::Other(js_to_string(x)),
            }
        }
    }
}

fn key_eq(a: &Key, b: &Key) -> bool {
    match (a, b) {
        (Key::Undefined, Key::Undefined) => true,
        (Key::Null, Key::Null) => true,
        (Key::Bool(x), Key::Bool(y)) => x == y,
        (Key::Num(x), Key::Num(y)) => x == y || (x.is_nan() && y.is_nan()),
        (Key::Str(x), Key::Str(y)) => x == y,
        (Key::Other(x), Key::Other(y)) => x == y,
        _ => false,
    }
}

struct Bucket {
    key: Key,
    id_value: Option<Value>,
    items: Vec<Value>,
}

fn spread_item(mod_value: &Value, file_name: Option<&Value>) -> Value {
    let mut map = Map::new();
    match mod_value {
        Value::Object(o) => {
            for (k, v) in o {
                map.insert(k.clone(), v.clone());
            }
        }
        Value::Array(a) => {
            for (i, v) in a.iter().enumerate() {
                map.insert(i.to_string(), v.clone());
            }
        }
        Value::String(s) => {
            for (i, ch) in s.chars().enumerate() {
                map.insert(i.to_string(), Value::String(ch.to_string()));
            }
        }
        _ => {}
    }
    match file_name {
        Some(v) if !is_undef(v) => {
            map.insert("fileName".to_string(), v.clone());
        }
        _ => {
            map.insert("fileName".to_string(), js::undefined());
        }
    }
    Value::Object(map)
}

fn nested_of(item: &Value) -> bool {
    truthy(get_prop(item, "nested").ok().flatten())
}

fn is_conflict_dependency(dependency: &Value) -> Result<bool, String> {
    if truthy(get_prop(dependency, "conflict")?) {
        return Ok(true);
    }
    let range = get_prop(dependency, "versionRange")?;
    Ok(js_coalesce(range).contains("NOT-COMPATIBLE"))
}

fn dependency_evaluation(
    dependency: &Value,
    version: Option<&Value>,
) -> Result<&'static str, String> {
    let ecosystem = get_prop(dependency, "ecosystem")?;
    if matches!(ecosystem, Some(Value::String(s)) if s == "fabric") {
        let range = get_prop(dependency, "versionRange")?;
        let result = eval_fabric_predicate(range, version);
        if truthy(get_prop(dependency, "conflict")?) {
            return Ok(if result == "ok" { "incompatible" } else { "ok" });
        }
        return Ok(result);
    }
    if is_conflict_dependency(dependency)? {
        let conflict_type = get_prop(dependency, "conflictType")?;
        if matches!(conflict_type, Some(Value::String(s)) if s == "neoforge-incompatible") {
            let range_value = get_prop(dependency, "versionRange")?;
            let range = js_trim(&js_coalesce(range_value)).to_string();
            if range.is_empty() || range == "*" {
                return Ok("incompatible");
            }
            let evaluated = eval_version_range(range_value, version);
            if evaluated == "ok" {
                return Ok("incompatible");
            }
            if evaluated == "incompatible" {
                return Ok("ok");
            }
            return Ok("unknown");
        }
        let evaluated = eval_version_range(get_prop(dependency, "versionRange")?, version);
        return Ok(if evaluated == "incompatible" {
            "incompatible"
        } else {
            "unknown"
        });
    }
    Ok(eval_version_range(
        get_prop(dependency, "versionRange")?,
        version,
    ))
}

fn requester_version(mods: &[Value], owner: Option<&Value>) -> Result<Option<Value>, String> {
    let owner_key = key_of(owner);
    for mdl in mods {
        let id = get_prop(mdl, "id")?;
        if key_eq(&key_of(id), &owner_key) {
            let version = get_prop(mdl, "version")?;
            return Ok(match version {
                None => Some(Value::String(String::new())),
                Some(v) if v.is_null() || is_undef(v) => Some(Value::String(String::new())),
                Some(v) => Some(v.clone()),
            });
        }
    }
    Ok(Some(Value::String(String::new())))
}

fn push_opt(map: &mut Map<String, Value>, key: &str, value: Option<Value>) {
    if let Some(v) = value
        && !is_undef(&v)
    {
        map.insert(key.to_string(), v);
    }
}

fn ecosystem_template(dependency: &Value) -> Result<String, String> {
    match get_prop(dependency, "ecosystem")? {
        None => Ok("forge".to_string()),
        Some(v) if v.is_null() || is_undef(v) => Ok("forge".to_string()),
        Some(v) => Ok(js_to_string(v)),
    }
}

fn collect_issues(infos: &Value) -> Result<Vec<Value>, String> {
    let infos_vec: Vec<Value> = match infos {
        Value::Array(a) => a.clone(),
        Value::String(s) => {
            if s.is_empty() {
                Vec::new()
            } else {
                return Err("TypeError: info.mods is not iterable".to_string());
            }
        }
        _ => return Err("TypeError: infos is not iterable".to_string()),
    };

    let mut buckets: Vec<Bucket> = Vec::new();
    for info in &infos_vec {
        let mods_value = get_prop(info, "mods")?;
        let mods: Vec<Value> = match mods_value {
            Some(Value::Array(a)) => a.clone(),
            Some(Value::String(s)) => s.chars().map(|c| Value::String(c.to_string())).collect(),
            _ => return Err("TypeError: info.mods is not iterable".to_string()),
        };
        let file_name = get_prop(info, "fileName")?;
        for mdl in &mods {
            let id = get_prop(mdl, "id")?;
            let key = key_of(id);
            let item = spread_item(mdl, file_name);
            match buckets.iter_mut().find(|b| key_eq(&b.key, &key)) {
                Some(bucket) => bucket.items.push(item),
                None => buckets.push(Bucket {
                    key,
                    id_value: opt_owned(id),
                    items: vec![item],
                }),
            }
        }
    }

    let mut issues: Vec<Value> = Vec::new();
    for bucket in &buckets {
        let top: Vec<&Value> = bucket
            .items
            .iter()
            .filter(|item| !nested_of(item))
            .collect();
        if top.len() > 1 {
            let files: Vec<Value> = top
                .iter()
                .map(|item| match get_prop(item, "fileName").ok().flatten() {
                    Some(v) if !is_undef(v) => v.clone(),
                    _ => Value::Null,
                })
                .collect();
            let mut map = Map::new();
            map.insert("kind".to_string(), Value::String("duplicate".to_string()));
            push_opt(&mut map, "modId", bucket.id_value.clone());
            map.insert("files".to_string(), Value::Array(files));
            map.insert(
                "signature".to_string(),
                Value::String(format!(
                    "duplicate|{}",
                    js_template(bucket.id_value.as_ref())
                )),
            );
            issues.push(Value::Object(map));
        }
    }

    for info in &infos_vec {
        let mods_prop = get_prop(info, "mods")?;
        let mods: &Vec<Value> = match mods_prop {
            Some(Value::Array(a)) => a,
            _ => return Err("TypeError: info.mods.map is not a function".to_string()),
        };
        let mut owners: Vec<Key> = Vec::with_capacity(mods.len());
        for mdl in mods {
            let id = get_prop(mdl, "id")?;
            owners.push(key_of(id));
        }
        let deps_prop = get_prop(info, "dependencies")?;
        let deps: Vec<Value> = match deps_prop {
            Some(Value::Array(a)) => a.clone(),
            Some(Value::String(s)) => s.chars().map(|c| Value::String(c.to_string())).collect(),
            _ => return Err("TypeError: info.dependencies is not iterable".to_string()),
        };
        for dependency in &deps {
            let owner = get_prop(dependency, "owner")?;
            if !owners.iter().any(|k| key_eq(k, &key_of(owner))) {
                continue;
            }
            let mod_id = get_prop(dependency, "modId")?;
            let installed_index = buckets.iter().position(|b| key_eq(&b.key, &key_of(mod_id)));
            let range_value = get_prop(dependency, "versionRange")?;
            let signature_prefix = match installed_index {
                None => "missing",
                Some(_) => {
                    if is_conflict_dependency(dependency)? {
                        "conflict"
                    } else {
                        "dependency"
                    }
                }
            };
            let signature = format!(
                "{}|{}|{}|{}|{}",
                signature_prefix,
                js_template(owner),
                js_template(mod_id),
                ecosystem_template(dependency)?,
                js_template(range_value)
            );
            let requester_version = requester_version(mods, owner)?;
            match installed_index {
                None => {
                    let mandatory = get_prop(dependency, "mandatory")?;
                    let is_conflict = is_conflict_dependency(dependency)?;
                    let env = matches!(mod_id, Some(Value::String(s)) if ENVIRONMENT_MOD_IDS.contains(&s.as_str()));
                    let mandatory_true = !matches!(mandatory, Some(Value::Bool(false)));
                    if !mandatory_true || is_conflict || env {
                        continue;
                    }
                    let mut map = Map::new();
                    map.insert(
                        "kind".to_string(),
                        Value::String("missing-dependency".to_string()),
                    );
                    push_opt(&mut map, "requester", opt_owned(owner));
                    push_opt(&mut map, "requesterVersion", requester_version);
                    push_opt(&mut map, "dependency", opt_owned(mod_id));
                    push_opt(&mut map, "requiredRange", opt_owned(range_value));
                    map.insert("signature".to_string(), Value::String(signature));
                    issues.push(Value::Object(map));
                }
                Some(index) => {
                    let bucket = &buckets[index];
                    let is_conflict = is_conflict_dependency(dependency)?;
                    let mut evaluated: Vec<(usize, &'static str)> = Vec::new();
                    for (i, actual_item) in bucket.items.iter().enumerate() {
                        let version = get_prop(actual_item, "version")?;
                        let result = dependency_evaluation(dependency, version)?;
                        evaluated.push((i, result));
                    }
                    let chosen: Option<(usize, &'static str)> = if !is_conflict {
                        if evaluated.iter().any(|(_, r)| *r == "ok" || *r == "unknown") {
                            continue;
                        }
                        let primary = evaluated
                            .iter()
                            .find(|(i, _)| !nested_of(&bucket.items[*i]))
                            .or_else(|| evaluated.first());
                        match primary {
                            Some((i, r)) if *r == "incompatible" => Some((*i, *r)),
                            _ => continue,
                        }
                    } else {
                        let hit = evaluated
                            .iter()
                            .find(|(i, r)| *r == "incompatible" && !nested_of(&bucket.items[*i]))
                            .or_else(|| evaluated.iter().find(|(_, r)| *r == "incompatible"));
                        match hit {
                            Some((i, r)) => Some((*i, *r)),
                            None => continue,
                        }
                    };
                    let Some((chosen_index, _)) = chosen else {
                        continue;
                    };
                    let actual = &bucket.items[chosen_index];
                    let kind = if is_conflict {
                        "conflict"
                    } else {
                        "dependency"
                    };
                    let mut map = Map::new();
                    map.insert("kind".to_string(), Value::String(kind.to_string()));
                    push_opt(&mut map, "requester", opt_owned(owner));
                    push_opt(&mut map, "requesterVersion", requester_version);
                    push_opt(&mut map, "dependency", opt_owned(mod_id));
                    push_opt(
                        &mut map,
                        "actualVersion",
                        opt_owned(get_prop(actual, "version")?),
                    );
                    push_opt(&mut map, "requiredRange", opt_owned(range_value));
                    push_opt(
                        &mut map,
                        "installedFile",
                        opt_owned(get_prop(actual, "fileName")?),
                    );
                    map.insert("signature".to_string(), Value::String(signature));
                    issues.push(Value::Object(map));
                }
            }
        }
    }

    Ok(issues)
}

/// Port of collectModCompatibilityIssues (lib/mod-compat.js:761).
pub fn collect_mod_compatibility_issues(infos: Value) -> Result<Value, String> {
    Ok(Value::Array(collect_issues(&infos)?))
}

/// Port of newModCompatibilityIssues (lib/mod-compat.js:766).
pub fn new_mod_compatibility_issues(
    before_infos: Value,
    after_infos: Value,
) -> Result<Value, String> {
    let before = collect_issues(&before_infos)?;
    let before_signatures: Vec<String> = before
        .iter()
        .map(|issue| match issue.get("signature") {
            Some(Value::String(s)) => s.clone(),
            _ => "undefined".to_string(),
        })
        .collect();
    let after = collect_issues(&after_infos)?;
    let new_issues: Vec<Value> = after
        .into_iter()
        .filter(|issue| {
            let signature = match issue.get("signature") {
                Some(Value::String(s)) => s.clone(),
                _ => "undefined".to_string(),
            };
            !before_signatures.contains(&signature)
        })
        .collect();
    Ok(Value::Array(new_issues))
}

/// Port of annotationIssues (lib/mod-compat.js:772).
pub fn annotation_issues(mod_infos: Value) -> Result<Value, String> {
    let infos: Vec<Value> = match mod_infos {
        Value::Array(a) => a,
        Value::Null => {
            return Err(
                "TypeError: Cannot read properties of null (reading 'flatMap')".to_string(),
            );
        }
        ref v if is_undef(v) => {
            return Err(
                "TypeError: Cannot read properties of undefined (reading 'flatMap')".to_string(),
            );
        }
        _ => return Err("TypeError: modInfos.flatMap is not a function".to_string()),
    };
    let mut out: Vec<Value> = Vec::new();
    for info in &infos {
        let mismatches = get_prop(info, "annotationMismatches")?;
        let mismatches: &Vec<Value> = match mismatches {
            None => {
                return Err(
                    "TypeError: Cannot read properties of undefined (reading 'map')".to_string(),
                );
            }
            Some(Value::Null) => {
                return Err("TypeError: Cannot read properties of null (reading 'map')".to_string());
            }
            Some(Value::Array(a)) => a,
            Some(_) => {
                return Err("TypeError: annotationMismatches.map is not a function".to_string());
            }
        };
        let file_name = get_prop(info, "fileName")?;
        for mismatch in mismatches {
            let annotation_id = get_prop(mismatch, "annotationId")?;
            let declared_ids = get_prop(mismatch, "declaredIds")?;
            let mut map = Map::new();
            map.insert("kind".to_string(), Value::String("annotation".to_string()));
            push_opt(&mut map, "fileName", opt_owned(file_name));
            push_opt(&mut map, "annotationId", opt_owned(annotation_id));
            push_opt(&mut map, "declaredIds", opt_owned(declared_ids));
            map.insert(
                "signature".to_string(),
                Value::String(format!(
                    "annotation|{}|{}",
                    js_template(file_name),
                    js_template(annotation_id)
                )),
            );
            out.push(Value::Object(map));
        }
    }
    Ok(Value::Array(out))
}
