//! The Rust port of `lib/instance-profile.js`.
//!
//! Replace each `unimplemented!` with the port of the source function. Return `Err` where
//! the source throws or raises: the caller gets an error there too. After changing a
//! signature, run `rust-anything refresh` to regenerate the bindings. `rust-anything diff` checks
//! behavior against what the source recorded.

#![forbid(unsafe_code)]

use serde_json::{Map, Value, json};

use crate::js;

const SAFE_OPTION_ALLOWLIST: [&str; 7] = [
    "renderDistance",
    "simulationDistance",
    "particles",
    "graphicsMode",
    "entityShadows",
    "biomeBlendRadius",
    "maxFps",
];

const COMMON_DEP_SLUGS: [(&str, &str); 55] = [
    ("fabric", "fabric-api"),
    ("fabric-api", "fabric-api"),
    ("fabric-api-base", "fabric-api"),
    ("fabric-language-kotlin", "fabric-language-kotlin"),
    ("kotlinforforge", "kotlin-for-forge"),
    ("kotlin_for_forge", "kotlin-for-forge"),
    ("cloth-config", "cloth-config"),
    ("cloth-config2", "cloth-config"),
    ("cloth_config", "cloth-config"),
    ("architectury", "architectury-api"),
    ("geckolib", "geckolib"),
    ("geckolib3", "geckolib"),
    ("curios", "curios"),
    ("trinkets", "trinkets"),
    ("accessories", "accessories"),
    ("yungsapi", "yungs-api"),
    ("moonlight", "moonlight"),
    ("resourcefullib", "resourceful-lib"),
    ("resourcefulconfig", "resourceful-config"),
    ("citadel", "citadel"),
    ("collective", "collective"),
    ("balm", "balm"),
    ("bookshelf", "bookshelf"),
    ("placebo", "placebo"),
    ("puzzleslib", "puzzles-lib"),
    ("owo", "owo-lib"),
    ("flywheel", "flywheel"),
    ("patchouli", "patchouli"),
    ("iceberg", "iceberg"),
    ("framework", "framework"),
    ("terrablender", "terrablender"),
    ("cardinal-components-api", "cardinal-components-api"),
    ("cardinal-components-base", "cardinal-components-api"),
    ("polylib", "polylib"),
    ("supermartijn642corelib", "supermartijn642s-core-lib"),
    ("supermartijn642configlib", "supermartijn642s-config-lib"),
    ("cobweb", "cobweb"),
    ("coroutil", "coroutil"),
    ("cupboard", "cupboard"),
    ("glitchcore", "glitchcore"),
    ("octolib", "octolib"),
    ("fzzy_config", "fzzy-config"),
    ("yet_another_config_lib_v3", "yacl"),
    ("yet-another-config-lib", "yacl"),
    ("modmenu", "modmenu"),
    ("forgeconfigapiport", "forge-config-api-port"),
    ("configured", "configured"),
    ("polymer-core", "polymer"),
    ("placeholder-api", "placeholder-api"),
    ("sodium", "sodium"),
    ("embeddium", "embeddium"),
    ("iris", "iris"),
    ("create", "create"),
    ("farmersdelight", "farmers-delight"),
    ("jei", "jei"),
];

fn js_is_whitespace(c: char) -> bool {
    matches!(
        c,
        '\u{0009}'
            | '\u{000a}'
            | '\u{000b}'
            | '\u{000c}'
            | '\u{000d}'
            | ' '
            | '\u{00a0}'
            | '\u{1680}'
            | '\u{2028}'
            | '\u{2029}'
            | '\u{202f}'
            | '\u{205f}'
            | '\u{3000}'
            | '\u{feff}'
    ) || ('\u{2000}'..='\u{200a}').contains(&c)
}

fn js_trim(s: &str) -> &str {
    s.trim_matches(js_is_whitespace)
}

fn unit_is_js_whitespace(u: u16) -> bool {
    char::from_u32(u32::from(u)).is_some_and(js_is_whitespace)
}

fn js_trim_units(units: &[u16]) -> &[u16] {
    let mut start = 0;
    let mut end = units.len();
    while start < end && unit_is_js_whitespace(units[start]) {
        start += 1;
    }
    while end > start && unit_is_js_whitespace(units[end - 1]) {
        end -= 1;
    }
    &units[start..end]
}

fn is_nullish(value: &Value) -> bool {
    value.is_null() || js::is_undefined(value)
}

fn number_text_from_marker(text: &str) -> String {
    let n = text.parse::<f64>().unwrap_or(f64::NAN);
    js::number_to_string(n)
}

fn object_tag(name: &str) -> String {
    format!("[object {name}]")
}

fn marker_bytes(value: &Value) -> Vec<u8> {
    value
        .as_array()
        .map(|items| {
            items
                .iter()
                .filter_map(|item| item.as_u64().and_then(|n| u8::try_from(n).ok()))
                .collect()
        })
        .unwrap_or_default()
}

fn js_object_to_string(o: &Map<String, Value>) -> String {
    if o.len() == 1
        && let Some((key, value)) = o.iter().next()
    {
        match key.as_str() {
            "$object" => return object_tag("Object").to_string(),
            "$undefined" => return "undefined".to_string(),
            "$num" => return number_text_from_marker(value.as_str().unwrap_or("NaN")),
            "$bigint" => return value.as_str().unwrap_or("0").to_string(),
            "$utf16" => {
                let units: Vec<u16> = value
                    .as_array()
                    .map(|items| {
                        items
                            .iter()
                            .filter_map(|u| u.as_u64().and_then(|n| u16::try_from(n).ok()))
                            .collect()
                    })
                    .unwrap_or_default();
                return String::from_utf16_lossy(&units);
            }
            "$regexp" => {
                if let Some(re) = js::RegExp::from_value(&Value::Object(o.clone())) {
                    return format!("/{}/{}", re.source, re.flags);
                }
                return object_tag("RegExp").to_string();
            }
            "$map" => return object_tag("Map").to_string(),
            "$set" => return object_tag("Set").to_string(),
            "$date" => {
                let text = value.as_str().unwrap_or("");
                if text == "Invalid" {
                    return "Invalid Date".to_string();
                }
                return text.to_string();
            }
            "$bytes" => {
                let bytes = marker_bytes(value);
                return bytes
                    .iter()
                    .map(u8::to_string)
                    .collect::<Vec<_>>()
                    .join(",");
            }
            "$buffer" => {
                let bytes = marker_bytes(value);
                return String::from_utf8_lossy(&bytes).into_owned();
            }
            _ => {}
        }
    }
    object_tag("Object").to_string()
}

fn js_to_string(value: &Value) -> String {
    match value {
        Value::Null => "null".to_string(),
        Value::Bool(b) => {
            if *b {
                "true".to_string()
            } else {
                "false".to_string()
            }
        }
        Value::Number(n) => js::number_to_string(n.as_f64().unwrap_or(f64::NAN)),
        Value::String(s) => s.clone(),
        Value::Array(items) => {
            let mut parts: Vec<String> = Vec::with_capacity(items.len());
            for item in items {
                if item.is_null() || js::is_undefined(item) {
                    parts.push(String::new());
                } else {
                    parts.push(js_to_string(item));
                }
            }
            parts.join(",")
        }
        Value::Object(o) => js_object_to_string(o),
    }
}

fn js_to_string_or_empty(value: &Value) -> String {
    if is_nullish(value) {
        String::new()
    } else {
        js_to_string(value)
    }
}

fn js_string_units(value: &Value) -> Vec<u16> {
    if let Some(units) = js::string_units(value) {
        return units;
    }
    js_to_string(value).encode_utf16().collect()
}

fn js_string_units_or_empty(value: &Value) -> Vec<u16> {
    if is_nullish(value) {
        Vec::new()
    } else {
        js_string_units(value)
    }
}

fn js_get<'a>(target: &'a Value, key: &str) -> Option<&'a Value> {
    let Value::Object(o) = target else {
        return None;
    };
    if o.len() == 1
        && let Some(inner) = o.get("$object").and_then(Value::as_object)
    {
        return inner.get(key);
    }
    o.get(key)
}

fn fold_unit(u: u16) -> u16 {
    if (0x41..=0x5a).contains(&u) {
        u + 0x20
    } else if u == 0x017f {
        u16::from(b's')
    } else {
        u
    }
}

fn ends_with_folded(units: &[u16], suffix: &[u8]) -> bool {
    if units.len() < suffix.len() {
        return false;
    }
    let start = units.len() - suffix.len();
    units[start..]
        .iter()
        .zip(suffix.iter())
        .all(|(u, b)| fold_unit(*u) == u16::from(*b))
}

fn parse_int_10(text: &str) -> Option<f64> {
    let mut start = 0;
    for (i, c) in text.char_indices() {
        if js_is_whitespace(c) {
            start = i + c.len_utf8();
        } else {
            break;
        }
    }
    let rest = &text[start..];
    let bytes = rest.as_bytes();
    let mut pos = 0;
    let mut negative = false;
    if bytes.first() == Some(&b'-') {
        negative = true;
        pos = 1;
    } else if bytes.first() == Some(&b'+') {
        pos = 1;
    }
    let digits_start = pos;
    while pos < bytes.len() && bytes[pos].is_ascii_digit() {
        pos += 1;
    }
    if pos == digits_start {
        return None;
    }
    let digits = &rest[digits_start..pos];
    let mut number_text = String::with_capacity(digits.len() + 1);
    if negative {
        number_text.push('-');
    }
    number_text.push_str(digits);
    number_text.parse::<f64>().ok()
}

fn split_unit_lines(units: &[u16]) -> Vec<Vec<u16>> {
    let mut lines = Vec::new();
    let mut current = Vec::new();
    for &unit in units {
        if unit == u16::from(b'\n') {
            if current.last() == Some(&u16::from(b'\r')) {
                current.pop();
            }
            lines.push(std::mem::take(&mut current));
        } else {
            current.push(unit);
        }
    }
    lines.push(current);
    lines
}

fn array_index_key(key: &str) -> Option<u32> {
    if key.is_empty() || !key.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    if key.len() > 1 && key.starts_with('0') {
        return None;
    }
    key.parse::<u32>().ok().filter(|n| *n < 4_294_967_295)
}

fn own_entries_units(o: &Map<String, Value>) -> Vec<(Vec<u16>, Vec<u16>)> {
    let mut indices: Vec<(u32, &String, &Value)> = Vec::new();
    let mut strings: Vec<(&String, &Value)> = Vec::new();
    for (key, value) in o {
        match array_index_key(key) {
            Some(index) => indices.push((index, key, value)),
            None => strings.push((key, value)),
        }
    }
    indices.sort_by_key(|(index, _, _)| *index);
    let mut out: Vec<(Vec<u16>, Vec<u16>)> = Vec::new();
    for (_, key, value) in indices {
        out.push((key.encode_utf16().collect(), js_string_units(value)));
    }
    for (key, value) in strings {
        out.push((key.encode_utf16().collect(), js_string_units(value)));
    }
    out
}

fn string_entry_units(units: &[u16]) -> Vec<(Vec<u16>, Vec<u16>)> {
    units
        .iter()
        .enumerate()
        .map(|(index, unit)| (index.to_string().encode_utf16().collect(), vec![*unit]))
        .collect()
}

type EntryUnits = (Vec<u16>, Vec<u16>);

fn js_object_entries(updates: &Value) -> Result<Vec<EntryUnits>, String> {
    if is_nullish(updates) {
        return Err("TypeError: Cannot convert undefined or null to object".to_string());
    }
    match updates {
        Value::String(_) => Ok(string_entry_units(&js_string_units(updates))),
        Value::Array(items) => Ok(items
            .iter()
            .enumerate()
            .map(|(index, value)| {
                (
                    index.to_string().encode_utf16().collect(),
                    js_string_units(value),
                )
            })
            .collect()),
        Value::Object(o) => {
            if o.len() == 1
                && let Some((key, value)) = o.iter().next()
            {
                match key.as_str() {
                    "$object" => {
                        return Ok(value.as_object().map(own_entries_units).unwrap_or_default());
                    }
                    "$utf16" => {
                        let units = js::string_units(updates).unwrap_or_default();
                        return Ok(string_entry_units(&units));
                    }
                    "$bytes" | "$buffer" => {
                        let items = value.as_array().cloned().unwrap_or_default();
                        return Ok(items
                            .iter()
                            .enumerate()
                            .map(|(index, item)| {
                                (
                                    index.to_string().encode_utf16().collect(),
                                    js_to_string(item).encode_utf16().collect(),
                                )
                            })
                            .collect());
                    }
                    "$map" | "$set" | "$date" | "$regexp" | "$num" | "$bigint" => {
                        return Ok(Vec::new());
                    }
                    _ => {}
                }
            }
            Ok(own_entries_units(o))
        }
        _ => Ok(Vec::new()),
    }
}

fn parse_version_parts(mc_version: &Value) -> (f64, f64, f64) {
    let text = js_to_string_or_empty(mc_version);
    let parts: Vec<Option<f64>> = text.split('.').map(parse_int_10).collect();
    let pick = |index: usize, default: f64| {
        parts
            .get(index)
            .copied()
            .flatten()
            .filter(|n| n.is_finite())
            .unwrap_or(default)
    };
    (pick(0, 1.0), pick(1, 20.0), pick(2, 0.0))
}

fn common_dep_slug(clean: &str) -> Option<&'static str> {
    COMMON_DEP_SLUGS
        .iter()
        .find(|(key, _)| *key == clean)
        .map(|(_, slug)| *slug)
}

/// Port of `normalizeIdToken` (`lib/instance-profile.js:17`).
pub fn normalize_id_token(value: Value) -> Result<Value, String> {
    let text = js_to_string_or_empty(&value).to_lowercase();
    let filtered: String = text
        .chars()
        .filter(|c| c.is_ascii_lowercase() || c.is_ascii_digit())
        .collect();
    Ok(Value::String(filtered))
}

/// Port of `normalizeBilingualToken` (`lib/instance-profile.js:21`).
pub fn normalize_bilingual_token(value: Value) -> Result<Value, String> {
    let text = js_to_string_or_empty(&value).to_lowercase();
    let filtered: String = text
        .chars()
        .filter(|c| {
            c.is_ascii_lowercase() || c.is_ascii_digit() || ('\u{3400}'..='\u{9fff}').contains(c)
        })
        .collect();
    Ok(Value::String(filtered))
}

/// Port of `isPclDisabledModName` (`lib/instance-profile.js:26`).
pub fn is_pcl_disabled_mod_name(name: Value) -> Result<Value, String> {
    let units = js_string_units_or_empty(&name);
    let matched =
        ends_with_folded(&units, b".jar.disabled") || ends_with_folded(&units, b".jar.old");
    Ok(Value::Bool(matched))
}

/// Port of `restorePclDisabledModName` (`lib/instance-profile.js:31`).
pub fn restore_pcl_disabled_mod_name(name: Value) -> Result<Value, String> {
    let units = js_string_units_or_empty(&name);
    let keep = if ends_with_folded(&units, b".disabled") {
        units.len() - b".disabled".len()
    } else if ends_with_folded(&units, b".old") {
        units.len() - b".old".len()
    } else {
        units.len()
    };
    Ok(js::utf16_string(&units[..keep]))
}

/// Port of `sanitizeOptionTweak` (`lib/instance-profile.js:47`).
pub fn sanitize_option_tweak(key: Value, raw_value: Value) -> Result<Value, String> {
    let trimmed_key = js_trim(&js_to_string_or_empty(&key)).to_string();
    if !SAFE_OPTION_ALLOWLIST.contains(&trimmed_key.as_str()) {
        return Ok(Value::Null);
    }
    let value = js_trim(&js_to_string_or_empty(&raw_value)).to_string();
    if value.is_empty() {
        return Ok(Value::Null);
    }
    let clamped = |lo: f64, hi: f64| -> Value {
        match parse_int_10(&value) {
            Some(n) if n.is_finite() => {
                let bounded = if n < lo {
                    lo
                } else if n > hi {
                    hi
                } else {
                    n
                };
                Value::String(js::number_to_string(bounded))
            }
            _ => Value::Null,
        }
    };
    match trimmed_key.as_str() {
        "renderDistance" => Ok(clamped(2.0, 32.0)),
        "simulationDistance" => Ok(clamped(5.0, 32.0)),
        "biomeBlendRadius" => Ok(clamped(0.0, 7.0)),
        "maxFps" => Ok(clamped(10.0, 260.0)),
        "particles" | "graphicsMode" => Ok(if value == "0" || value == "1" || value == "2" {
            Value::String(value)
        } else {
            Value::Null
        }),
        "entityShadows" => {
            let lower = value.to_lowercase();
            Ok(if lower == "true" || lower == "false" {
                Value::String(lower)
            } else {
                Value::Null
            })
        }
        _ => Ok(Value::Null),
    }
}

/// Port of `parseOptionsTxt` (`lib/instance-profile.js:82`).
pub fn parse_options_txt(content: Value) -> Result<Value, String> {
    let content_units = js_string_units_or_empty(&content);
    let mut entries: Vec<(Vec<u16>, Vec<u16>)> = Vec::new();
    for line in split_unit_lines(&content_units) {
        let Some(idx) = line.iter().position(|u| *u == u16::from(b':')) else {
            continue;
        };
        if idx == 0 {
            continue;
        }
        let key = js_trim_units(&line[..idx]).to_vec();
        let value = js_trim_units(&line[idx + 1..]).to_vec();
        if key.is_empty() {
            continue;
        }
        if let Some(pos) = entries.iter().position(|(k, _)| *k == key) {
            entries[pos].1 = value;
        } else {
            entries.push((key, value));
        }
    }
    let pairs: Vec<Value> = entries
        .into_iter()
        .map(|(key, value)| json!([js::utf16_string(&key), js::utf16_string(&value)]))
        .collect();
    Ok(json!({ "$map": pairs }))
}

/// Port of `applyOptionsTxtUpdates` (`lib/instance-profile.js:94`).
pub fn apply_options_txt_updates(content: Value, updates: Value) -> Result<Value, String> {
    let content_units = js_string_units_or_empty(&content);
    let mut out: Vec<Vec<u16>> = if content_units.is_empty() {
        Vec::new()
    } else {
        split_unit_lines(&content_units)
    };
    let mut remaining = js_object_entries(&updates)?;
    for line in &mut out {
        let Some(idx) = line.iter().position(|u| *u == u16::from(b':')) else {
            continue;
        };
        if idx == 0 {
            continue;
        }
        let key = js_trim_units(&line[..idx]).to_vec();
        if let Some(pos) = remaining.iter().position(|(k, _)| *k == key) {
            let (_, next_value) = remaining.remove(pos);
            let mut replacement = Vec::with_capacity(key.len() + 1 + next_value.len());
            replacement.extend_from_slice(&key);
            replacement.push(u16::from(b':'));
            replacement.extend_from_slice(&next_value);
            *line = replacement;
        }
    }
    for (key, value) in remaining {
        let mut appended = Vec::with_capacity(key.len() + 1 + value.len());
        appended.extend_from_slice(&key);
        appended.push(u16::from(b':'));
        appended.extend_from_slice(&value);
        out.push(appended);
    }
    if let Some(last) = out.last()
        && last.is_empty()
    {
        out.pop();
    }
    let mut joined: Vec<u16> = Vec::new();
    for (index, line) in out.iter().enumerate() {
        if index > 0 {
            joined.push(u16::from(b'\n'));
        }
        joined.extend_from_slice(line);
    }
    joined.push(u16::from(b'\n'));
    Ok(js::utf16_string(&joined))
}

/// Port of `parseMcVersionParts` (`lib/instance-profile.js:114`).
pub fn parse_mc_version_parts(mc_version: Value) -> Result<Value, String> {
    let (major, minor, patch) = parse_version_parts(&mc_version);
    Ok(json!({
        "major": js::number(major),
        "minor": js::number(minor),
        "patch": js::number(patch),
    }))
}

/// Port of `resolveLoaderKey` (`lib/instance-profile.js:124`).
pub fn resolve_loader_key(target: Value) -> Result<Value, String> {
    let loader =
        js_to_string_or_empty(js_get(&target, "loader").unwrap_or(&Value::Null)).to_lowercase();
    let mc_version = js_get(&target, "minecraftVersion").unwrap_or(&Value::Null);
    let (_, minor, _) = parse_version_parts(mc_version);
    let result = if loader == "neoforge" {
        Some(if minor >= 21.0 {
            "neoforge-modern"
        } else {
            "forge"
        })
    } else if loader == "forge" {
        Some("forge")
    } else if loader == "fabric" || loader == "quilt" {
        Some("fabric")
    } else {
        None
    };
    Ok(match result {
        Some(key) => Value::String(key.to_string()),
        None => Value::Null,
    })
}

/// Port of `resolveDependencySlug` (`lib/instance-profile.js:205`).
pub fn resolve_dependency_slug(mod_id: Value, loader: Option<String>) -> Result<Value, String> {
    let clean = js_trim(&js_to_string_or_empty(&mod_id)).to_lowercase();
    if clean.is_empty() {
        return Ok(Value::Null);
    }
    if let Some(slug) = common_dep_slug(&clean) {
        return Ok(Value::String(slug.to_string()));
    }
    if clean.starts_with("fabric-") {
        let loader_key = loader.unwrap_or_default().to_lowercase();
        let slug = if loader_key == "fabric" || loader_key == "quilt" {
            "fabric-api"
        } else {
            "forgified-fabric-api"
        };
        return Ok(Value::String(slug.to_string()));
    }
    if clean.starts_with("cardinal-components-") {
        return Ok(Value::String("cardinal-components-api".to_string()));
    }
    // Own-property lookup on the frozen literal still sees Object.prototype's lowercase keys.
    if clean == "constructor" {
        return Ok(json!({ "$function": "Object" }));
    }
    let proto_key = "__proto__"; // recorded-literal: Object.prototype's own key reached by the plain-object lookup
    if clean == proto_key {
        return Ok(json!({}));
    }
    Ok(Value::String(clean.replace('_', "-")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_tokens_like_js() {
        assert_eq!(
            normalize_id_token(Value::String(" Sodium-Extra 1.2.3 ".into())).unwrap(),
            json!("sodiumextra123")
        );
        assert_eq!(
            normalize_bilingual_token(Value::String("中文 Mod_1".into())).unwrap(),
            json!("中文mod1")
        );
        assert_eq!(normalize_id_token(Value::Null).unwrap(), json!(""));
        assert_eq!(
            normalize_id_token(Value::String("İstanbul".into())).unwrap(),
            json!("istanbul")
        );
    }

    #[test]
    fn pcl_suffixes_fold_case() {
        assert_eq!(
            is_pcl_disabled_mod_name(Value::String("foo.jar.DIſABLED".into())).unwrap(),
            json!(true)
        );
        assert_eq!(
            restore_pcl_disabled_mod_name(Value::String("foo.jar.DIſABLED".into())).unwrap(),
            json!("foo.jar")
        );
        assert_eq!(
            is_pcl_disabled_mod_name(Value::String("foo.jar.old2".into())).unwrap(),
            json!(false)
        );
    }

    #[test]
    fn sanitizes_option_values() {
        assert_eq!(
            sanitize_option_tweak(json!("renderDistance"), json!("100")).unwrap(),
            json!("32")
        );
        assert_eq!(
            sanitize_option_tweak(json!("renderDistance"), json!("1")).unwrap(),
            json!("2")
        );
        assert_eq!(
            sanitize_option_tweak(json!("entityShadows"), json!("FALSE")).unwrap(),
            json!("false")
        );
        assert_eq!(
            sanitize_option_tweak(json!("unknownKey"), json!("1")).unwrap(),
            Value::Null
        );
        assert_eq!(
            sanitize_option_tweak(json!("maxFps"), json!("9".repeat(400))).unwrap(),
            Value::Null
        );
        assert_eq!(
            sanitize_option_tweak(json!("graphicsMode"), json!("2")).unwrap(),
            json!("2")
        );
    }

    #[test]
    fn parses_options_with_bom_and_crlf() {
        assert_eq!(
            parse_options_txt(json!("\u{feff}a:1\r\nb: 2 \nb:3")).unwrap(),
            json!({ "$map": [["a", "1"], ["b", "3"]] })
        );
    }

    #[test]
    fn updates_first_matching_option_line() {
        assert_eq!(
            apply_options_txt_updates(json!("a:1\r\na:2\r\n"), json!({ "a": "9" })).unwrap(),
            json!("a:9\na:2\n")
        );
        assert_eq!(
            apply_options_txt_updates(json!(""), json!({})).unwrap(),
            json!("\n")
        );
        assert!(apply_options_txt_updates(json!("a:1"), Value::Null).is_err());
    }

    #[test]
    fn parses_versions_and_loaders() {
        assert_eq!(
            parse_mc_version_parts(json!("1.21.0-forge")).unwrap(),
            json!({ "major": 1, "minor": 21, "patch": 0 })
        );
        assert_eq!(
            resolve_loader_key(json!({ "loader": "neoforge", "minecraftVersion": "1.21" }))
                .unwrap(),
            json!("neoforge-modern")
        );
        assert_eq!(
            resolve_loader_key(json!({ "loader": "neoforge", "minecraftVersion": "1.20.4" }))
                .unwrap(),
            json!("forge")
        );
        assert_eq!(resolve_loader_key(json!(null)).unwrap(), Value::Null);
    }

    #[test]
    fn resolves_dependency_slugs() {
        assert_eq!(
            resolve_dependency_slug(json!("some_mod_id"), None).unwrap(),
            json!("some-mod-id")
        );
        assert_eq!(
            resolve_dependency_slug(json!("fabric-custom"), Some("fabric".into())).unwrap(),
            json!("fabric-api")
        );
        assert_eq!(
            resolve_dependency_slug(json!("fabric-custom"), Some("forge".into())).unwrap(),
            json!("forgified-fabric-api")
        );
        assert_eq!(
            resolve_dependency_slug(json!("  "), None).unwrap(),
            Value::Null
        );
    }
}
