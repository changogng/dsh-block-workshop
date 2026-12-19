//! The Rust port of lib/modrinth.js.
//!
//! Pure normalization and compatibility helpers. ModrinthClient (network access) stays in JS.

#![forbid(unsafe_code)]

use crate::js;
use regex::Regex;
use serde_json::{Map, Value};
use std::sync::LazyLock;

fn obj(entries: Vec<(&str, Value)>) -> Value {
    let mut map = Map::new();
    for (key, value) in entries {
        map.insert(key.to_string(), value);
    }
    Value::Object(map)
}

fn arr(items: Vec<Value>) -> Value {
    Value::Array(items)
}

fn undefined() -> Value {
    js::undefined()
}

fn is_undef(value: &Value) -> bool {
    js::is_undefined(value)
}

fn is_nullish(value: &Value) -> bool {
    value.is_null() || is_undef(value)
}

fn is_number(value: &Value) -> bool {
    js::as_number(value).is_some()
}

fn marker<'a>(o: &'a Map<String, Value>, key: &str) -> Option<&'a Value> {
    if o.len() == 1 { o.get(key) } else { None }
}

fn is_utf16_marker(value: &Value) -> bool {
    matches!(value, Value::Object(o) if marker(o, "$utf16").is_some())
}

fn is_js_string(value: &Value) -> bool {
    matches!(value, Value::String(_)) || is_utf16_marker(value)
}

fn string_text(value: &Value) -> Option<String> {
    match value {
        Value::String(s) => Some(s.clone()),
        _ if is_utf16_marker(value) => {
            js::string_units(value).map(|units| String::from_utf16_lossy(&units))
        }
        _ => None,
    }
}

fn is_string_eq(value: &Value, expected: &str) -> bool {
    is_js_string(value) && string_text(value).as_deref() == Some(expected)
}

fn or_default(value: Value, fallback: Value) -> Value {
    if is_nullish(&value) { fallback } else { value }
}

fn array_index(key: &str) -> Option<usize> {
    if key.is_empty() || !key.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    if key.len() > 1 && key.starts_with('0') {
        return None;
    }
    key.parse().ok()
}

fn string_property(units: &[u16], key: &str) -> Value {
    if key == "length" {
        return Value::from(units.len() as u64);
    }
    if let Some(index) = array_index(key)
        && let Some(unit) = units.get(index)
    {
        return js::utf16_string(&[*unit]);
    }
    undefined()
}

fn get_prop(value: &Value, key: &str) -> Result<Value, String> {
    if is_undef(value) {
        return Err(format!(
            "TypeError: Cannot read properties of undefined (reading '{key}')"
        ));
    }
    if value.is_null() {
        return Err(format!(
            "TypeError: Cannot read properties of null (reading '{key}')"
        ));
    }
    match value {
        Value::Object(o) => {
            if let Some(inner) = marker(o, "$object").and_then(Value::as_object) {
                return Ok(inner.get(key).cloned().unwrap_or_else(undefined));
            }
            if is_utf16_marker(value) {
                let units = js::string_units(value).unwrap_or_default();
                return Ok(string_property(&units, key));
            }
            Ok(o.get(key).cloned().unwrap_or_else(undefined))
        }
        Value::Array(items) => {
            if key == "length" {
                return Ok(Value::from(items.len() as u64));
            }
            if let Some(index) = array_index(key) {
                return Ok(items.get(index).cloned().unwrap_or_else(undefined));
            }
            Ok(undefined())
        }
        Value::String(s) => {
            let units: Vec<u16> = s.encode_utf16().collect();
            Ok(string_property(&units, key))
        }
        _ => Ok(undefined()),
    }
}

fn optional_get(value: &Value, key: &str) -> Result<Value, String> {
    if is_nullish(value) {
        Ok(undefined())
    } else {
        get_prop(value, key)
    }
}

fn truthy(value: &Value) -> bool {
    match value {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|x| x != 0.0),
        Value::String(s) => !s.is_empty(),
        Value::Array(_) => true,
        Value::Object(o) => {
            if is_undef(value) {
                false
            } else if let Some(n) = js::as_number(value) {
                n != 0.0 && !n.is_nan()
            } else if let Some(u) = marker(o, "$utf16") {
                u.as_array().is_some_and(|units| !units.is_empty())
            } else if let Some(b) = marker(o, "$bigint") {
                b.as_str().is_some_and(|digits| digits != "0")
            } else {
                true
            }
        }
    }
}

fn object_to_string(o: &Map<String, Value>) -> Result<String, String> {
    if o.contains_key("toString") {
        return Err("TypeError: Cannot convert object to primitive value".to_string());
    }
    Ok("[object Object]".to_string())
}

fn to_js_string(value: &Value) -> Result<String, String> {
    match value {
        Value::Null => Ok("null".to_string()),
        Value::Bool(b) => Ok(if *b { "true" } else { "false" }.to_string()),
        Value::Number(n) => Ok(js::number_to_string(n.as_f64().unwrap_or(f64::NAN))),
        Value::String(s) => Ok(s.clone()),
        Value::Array(items) => {
            let mut parts: Vec<String> = Vec::with_capacity(items.len());
            for item in items {
                if item.is_null() || is_undef(item) {
                    parts.push(String::new());
                } else {
                    parts.push(to_js_string(item)?);
                }
            }
            Ok(parts.join(","))
        }
        Value::Object(o) => {
            if is_undef(value) {
                return Ok("undefined".to_string());
            }
            if let Some(n) = marker(o, "$num") {
                let x = match n.as_str() {
                    Some("NaN") => f64::NAN,
                    Some("Infinity") => f64::INFINITY,
                    Some("-Infinity") => f64::NEG_INFINITY,
                    _ => -0.0,
                };
                return Ok(js::number_to_string(x));
            }
            if is_utf16_marker(value) {
                let units = js::string_units(value).unwrap_or_default();
                return Ok(String::from_utf16_lossy(&units));
            }
            if let Some(b) = marker(o, "$bigint") {
                return Ok(b.as_str().unwrap_or("0").to_string());
            }
            if let Some(re) = marker(o, "$regexp") {
                let source = re.get("source").and_then(Value::as_str).unwrap_or("");
                let flags = re.get("flags").and_then(Value::as_str).unwrap_or("");
                return Ok(format!("/{source}/{flags}"));
            }
            if marker(o, "$map").is_some() {
                return Ok("[object Map]".to_string());
            }
            if marker(o, "$set").is_some() {
                return Ok("[object Set]".to_string());
            }
            if let Some(inner) = marker(o, "$object").and_then(Value::as_object) {
                return object_to_string(inner);
            }
            object_to_string(o)
        }
    }
}

fn same_value_zero(a: &Value, b: &Value) -> bool {
    if is_undef(a) || is_undef(b) {
        return is_undef(a) && is_undef(b);
    }
    if a.is_null() || b.is_null() {
        return a.is_null() && b.is_null();
    }
    if js::as_number(a).is_some() || js::as_number(b).is_some() {
        return match (js::as_number(a), js::as_number(b)) {
            (Some(x), Some(y)) => x == y || (x.is_nan() && y.is_nan()),
            _ => false,
        };
    }
    if let (Value::Bool(x), Value::Bool(y)) = (a, b) {
        return x == y;
    }
    if is_js_string(a) || is_js_string(b) {
        return match (string_text(a), string_text(b)) {
            (Some(x), Some(y)) => x == y,
            _ => false,
        };
    }
    false
}

fn js_includes(receiver: &Value, needle: &Value) -> Result<bool, String> {
    if let Value::Array(items) = receiver {
        return Ok(items.iter().any(|item| same_value_zero(item, needle)));
    }
    if let Some(units) = js::string_units(receiver) {
        let needle_text = to_js_string(needle)?;
        let needle_units: Vec<u16> = needle_text.encode_utf16().collect();
        if needle_units.is_empty() {
            return Ok(true);
        }
        return Ok(units
            .windows(needle_units.len())
            .any(|window| window == needle_units.as_slice()));
    }
    Err("TypeError: receiver.includes is not a function".to_string())
}

fn is_js_whitespace(c: char) -> bool {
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
            | '\u{2000}'
            ..='\u{200a}'
                | '\u{2028}'
                | '\u{2029}'
                | '\u{202f}'
                | '\u{205f}'
                | '\u{3000}'
                | '\u{feff}'
    )
}

const WS: &str = r"[\t\n\x0b\x0c\r \x{a0}\x{1680}\x{2000}-\x{200a}\x{2028}\x{2029}\x{202f}\x{205f}\x{3000}\x{feff}]";

struct MarkdownRegexes {
    image_link: Regex,
    image: Regex,
    empty_link: Regex,
    link: Regex,
    tag: Regex,
    fence: Regex,
    inline_code: Regex,
    bold: Regex,
    underline: Regex,
    heading: Regex,
    quote: Regex,
    rule: Regex,
    newlines: Regex,
}

static MARKDOWN_REGEXES: LazyLock<Result<MarkdownRegexes, String>> = LazyLock::new(|| {
    Ok(MarkdownRegexes {
        image_link: Regex::new(r"\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)").map_err(|e| e.to_string())?,
        image: Regex::new(r"!\[[^\]]*\]\([^)]*\)").map_err(|e| e.to_string())?,
        empty_link: Regex::new(r"\[\]\([^)]*\)").map_err(|e| e.to_string())?,
        link: Regex::new(r"\[([^\]]+)\]\([^)]*\)").map_err(|e| e.to_string())?,
        tag: Regex::new(r"<[^>]+>").map_err(|e| e.to_string())?,
        fence: Regex::new(r"```[^\n]*\n?").map_err(|e| e.to_string())?,
        inline_code: Regex::new(r"`([^`]+)`").map_err(|e| e.to_string())?,
        bold: Regex::new(r"\*\*([^*\n]+)\*\*").map_err(|e| e.to_string())?,
        underline: Regex::new(r"__([^_\n]+)__").map_err(|e| e.to_string())?,
        heading: Regex::new(&format!(r"(?m)^{WS}{{0,3}}#{{1,6}}{WS}+"))
            .map_err(|e| e.to_string())?,
        quote: Regex::new(&format!(r"(?m)^{WS}*>{}?", WS)).map_err(|e| e.to_string())?,
        rule: Regex::new(&format!(r"(?m)^{WS}*[-*_]{{3,}}{WS}*$")).map_err(|e| e.to_string())?,
        newlines: Regex::new(r"\n{3,}").map_err(|e| e.to_string())?,
    })
});

fn markdown_plain(input: &str) -> Result<String, String> {
    let regexes = MARKDOWN_REGEXES
        .as_ref()
        .map_err(|e| format!("TypeError: {e}"))?;
    let mut text = input.to_string();
    text = regexes.image_link.replace_all(&text, "").into_owned();
    text = regexes.image.replace_all(&text, "").into_owned();
    text = regexes.empty_link.replace_all(&text, "").into_owned();
    text = regexes.link.replace_all(&text, "$1").into_owned();
    text = regexes.tag.replace_all(&text, "").into_owned();
    text = regexes.fence.replace_all(&text, "").into_owned();
    text = regexes.inline_code.replace_all(&text, "$1").into_owned();
    text = regexes.bold.replace_all(&text, "$1").into_owned();
    text = regexes.underline.replace_all(&text, "$1").into_owned();
    text = regexes.heading.replace_all(&text, "").into_owned();
    text = regexes.quote.replace_all(&text, "").into_owned();
    text = regexes.rule.replace_all(&text, "").into_owned();
    text = regexes.newlines.replace_all(&text, "\n\n").into_owned();
    Ok(text.trim_matches(is_js_whitespace).to_string())
}

fn slice_units_to_value(units: &[u16], end: usize) -> Value {
    js::utf16_string(&units[..units.len().min(end)])
}

fn slice_string_value(value: &Value, end: usize) -> Result<Value, String> {
    let units =
        js::string_units(value).ok_or_else(|| "TypeError: value is not a string".to_string())?;
    Ok(slice_units_to_value(&units, end))
}

/// Port of normalizeSearchHit (lib/modrinth.js:213).
pub fn normalize_search_hit(hit: Value) -> Result<Value, String> {
    let id = get_prop(&hit, "project_id")?;
    let slug = get_prop(&hit, "slug")?;
    let title = get_prop(&hit, "title")?;
    let description = get_prop(&hit, "description")?;
    let author = get_prop(&hit, "author")?;
    let categories = {
        let display = get_prop(&hit, "display_categories")?;
        if is_nullish(&display) {
            let cats = get_prop(&hit, "categories")?;
            or_default(cats, arr(Vec::new()))
        } else {
            display
        }
    };
    let downloads = or_default(get_prop(&hit, "downloads")?, Value::from(0));
    let follows = or_default(get_prop(&hit, "follows")?, Value::from(0));
    let icon_url = or_default(get_prop(&hit, "icon_url")?, Value::Null);
    let date_modified = or_default(get_prop(&hit, "date_modified")?, Value::Null);
    let latest_version = or_default(get_prop(&hit, "latest_version")?, Value::Null);
    let color = {
        let value = get_prop(&hit, "color")?;
        if is_number(&value) {
            value
        } else {
            Value::Null
        }
    };
    let project_type = or_default(get_prop(&hit, "project_type")?, Value::Null);
    let source = or_default(
        get_prop(&hit, "source_id")?,
        Value::String("modrinth".to_string()),
    );
    let source_label = or_default(
        get_prop(&hit, "source_label")?,
        Value::String("Modrinth".to_string()),
    );
    let source_via = or_default(get_prop(&hit, "source_via")?, Value::Null);
    Ok(obj(vec![
        ("id", id),
        ("slug", slug),
        ("title", title),
        ("description", description),
        ("author", author),
        ("categories", categories),
        ("downloads", downloads),
        ("follows", follows),
        ("iconUrl", icon_url),
        ("dateModified", date_modified),
        ("latestVersion", latest_version),
        ("color", color),
        ("projectType", project_type),
        ("source", source),
        ("sourceLabel", source_label),
        ("sourceVia", source_via),
    ]))
}

/// Port of markdownToPlain (lib/modrinth.js:235).
pub fn markdown_to_plain(markdown: Value) -> Result<Value, String> {
    let text = to_js_string(&markdown)?;
    Ok(Value::String(markdown_plain(&text)?))
}

/// Port of normalizeProject (lib/modrinth.js:254).
pub fn normalize_project(project: Value) -> Result<Value, String> {
    let id = get_prop(&project, "id")?;
    let slug = get_prop(&project, "slug")?;
    let title = get_prop(&project, "title")?;
    let description = or_default(
        get_prop(&project, "description")?,
        Value::String(String::new()),
    );
    let body = {
        let value = get_prop(&project, "body")?;
        if is_js_string(&value) {
            let text = string_text(&value).unwrap_or_default();
            let plain = markdown_plain(&text)?;
            let units: Vec<u16> = plain.encode_utf16().collect();
            slice_units_to_value(&units, 7000)
        } else {
            Value::String(String::new())
        }
    };
    let project_type = get_prop(&project, "project_type")?;
    let categories = {
        let display = get_prop(&project, "display_categories")?;
        if is_nullish(&display) {
            let cats = get_prop(&project, "categories")?;
            or_default(cats, arr(Vec::new()))
        } else {
            display
        }
    };
    let downloads = or_default(get_prop(&project, "downloads")?, Value::from(0));
    let followers = {
        let followers = get_prop(&project, "followers")?;
        if is_nullish(&followers) {
            let follows = get_prop(&project, "follows")?;
            or_default(follows, Value::from(0))
        } else {
            followers
        }
    };
    let icon_url = or_default(get_prop(&project, "icon_url")?, Value::Null);
    let gallery = {
        let value = get_prop(&project, "gallery")?;
        let mut out: Vec<Value> = Vec::new();
        if let Value::Array(images) = value {
            for image in &images {
                let url = if is_js_string(image) {
                    image.clone()
                } else {
                    optional_get(image, "url")?
                };
                if is_js_string(&url) && truthy(&url) {
                    out.push(url);
                }
            }
        }
        out.truncate(8);
        arr(out)
    };
    let published_at = or_default(get_prop(&project, "published")?, Value::Null);
    let updated_at = or_default(get_prop(&project, "updated")?, Value::Null);
    let license = {
        let value = get_prop(&project, "license")?;
        if is_nullish(&value) {
            Value::Null
        } else {
            let id = get_prop(&value, "id")?;
            if !is_nullish(&id) {
                id
            } else {
                let name = get_prop(&value, "name")?;
                if !is_nullish(&name) {
                    name
                } else {
                    Value::Null
                }
            }
        }
    };
    let client_side = or_default(get_prop(&project, "client_side")?, Value::Null);
    let server_side = or_default(get_prop(&project, "server_side")?, Value::Null);
    let webpage_url = {
        let value = get_prop(&project, "webpage_url")?;
        if is_nullish(&value) {
            let kind = get_prop(&project, "project_type")?;
            let slug_value = get_prop(&project, "slug")?;
            Value::String(format!(
                "https://modrinth.com/{}/{}",
                to_js_string(&kind)?,
                to_js_string(&slug_value)?
            ))
        } else {
            value
        }
    };
    let source_url = or_default(get_prop(&project, "source_url")?, Value::Null);
    let issues_url = or_default(get_prop(&project, "issues_url")?, Value::Null);
    let wiki_url = or_default(get_prop(&project, "wiki_url")?, Value::Null);
    let source = or_default(
        get_prop(&project, "source_id")?,
        Value::String("modrinth".to_string()),
    );
    let source_label = or_default(
        get_prop(&project, "source_label")?,
        Value::String("Modrinth".to_string()),
    );
    let source_via = or_default(get_prop(&project, "source_via")?, Value::Null);
    let allow_mod_distribution = or_default(
        get_prop(&project, "allow_mod_distribution")?,
        Value::Bool(true),
    );
    Ok(obj(vec![
        ("id", id),
        ("slug", slug),
        ("title", title),
        ("description", description),
        ("body", body),
        ("projectType", project_type),
        ("categories", categories),
        ("downloads", downloads),
        ("followers", followers),
        ("iconUrl", icon_url),
        ("gallery", gallery),
        ("publishedAt", published_at),
        ("updatedAt", updated_at),
        ("license", license),
        ("clientSide", client_side),
        ("serverSide", server_side),
        ("webpageUrl", webpage_url),
        ("sourceUrl", source_url),
        ("issuesUrl", issues_url),
        ("wikiUrl", wiki_url),
        ("source", source),
        ("sourceLabel", source_label),
        ("sourceVia", source_via),
        ("allowModDistribution", allow_mod_distribution),
    ]))
}

fn primary_file_value(version: &Value) -> Result<Value, String> {
    let files = optional_get(version, "files")?;
    let Value::Array(items) = files else {
        return Ok(Value::Null);
    };
    for file in &items {
        let primary = get_prop(file, "primary")?;
        if truthy(&primary) {
            let url = get_prop(file, "url")?;
            if truthy(&url) {
                return Ok(file.clone());
            }
        }
    }
    for file in &items {
        let url = get_prop(file, "url")?;
        if truthy(&url) {
            return Ok(file.clone());
        }
    }
    Ok(Value::Null)
}

/// Port of primaryFile (lib/modrinth.js:289).
pub fn primary_file(version: Value) -> Result<Value, String> {
    primary_file_value(&version)
}

/// Port of normalizeVersion (lib/modrinth.js:295).
pub fn normalize_version(version: Value) -> Result<Value, String> {
    let id = get_prop(&version, "id")?;
    let project_id = get_prop(&version, "project_id")?;
    let name = get_prop(&version, "name")?;
    let version_number = get_prop(&version, "version_number")?;
    let version_type = get_prop(&version, "version_type")?;
    let game_versions = or_default(get_prop(&version, "game_versions")?, arr(Vec::new()));
    let loaders = or_default(get_prop(&version, "loaders")?, arr(Vec::new()));
    let date_published = or_default(get_prop(&version, "date_published")?, Value::Null);
    let downloads = or_default(get_prop(&version, "downloads")?, Value::from(0));
    let changelog = {
        let value = get_prop(&version, "changelog")?;
        if is_js_string(&value) {
            slice_string_value(&value, 800)?
        } else {
            Value::String(String::new())
        }
    };
    let dependencies = {
        let value = get_prop(&version, "dependencies")?;
        let items: Vec<Value> = match value {
            v if is_nullish(&v) => Vec::new(),
            Value::Array(items) => items,
            _ => {
                return Err(
                    "TypeError: (version.dependencies ?? []).map is not a function".to_string(),
                );
            }
        };
        let mut out: Vec<Value> = Vec::with_capacity(items.len());
        for dep in &items {
            let project_id = or_default(get_prop(dep, "project_id")?, Value::Null);
            let version_id = or_default(get_prop(dep, "version_id")?, Value::Null);
            let dependency_type = get_prop(dep, "dependency_type")?;
            out.push(obj(vec![
                ("projectId", project_id),
                ("versionId", version_id),
                ("dependencyType", dependency_type),
            ]));
        }
        arr(out)
    };
    let files = {
        let value = get_prop(&version, "files")?;
        let items: Vec<Value> = match value {
            v if is_nullish(&v) => Vec::new(),
            Value::Array(items) => items,
            _ => return Err("TypeError: (version.files ?? []).map is not a function".to_string()),
        };
        let mut out: Vec<Value> = Vec::with_capacity(items.len());
        for file in &items {
            let filename = get_prop(file, "filename")?;
            let primary = Value::Bool(truthy(&get_prop(file, "primary")?));
            let size = or_default(get_prop(file, "size")?, Value::Null);
            let hashes = optional_get(file, "hashes")?;
            let (sha1, sha512) = if is_nullish(&hashes) {
                (Value::Null, Value::Null)
            } else {
                (
                    or_default(get_prop(&hashes, "sha1")?, Value::Null),
                    or_default(get_prop(&hashes, "sha512")?, Value::Null),
                )
            };
            out.push(obj(vec![
                ("filename", filename),
                ("primary", primary),
                ("size", size),
                ("sha1", sha1),
                ("sha512", sha512),
            ]));
        }
        arr(out)
    };
    Ok(obj(vec![
        ("id", id),
        ("projectId", project_id),
        ("name", name),
        ("versionNumber", version_number),
        ("versionType", version_type),
        ("gameVersions", game_versions),
        ("loaders", loaders),
        ("datePublished", date_published),
        ("downloads", downloads),
        ("changelog", changelog),
        ("dependencies", dependencies),
        ("files", files),
    ]))
}

fn is_compatible(version: &Value, target: &Value, kind: &Value) -> Result<bool, String> {
    if !truthy(version) {
        return Ok(false);
    }
    let valid = optional_get(target, "valid")?;
    if !truthy(&valid) {
        return Ok(false);
    }
    let game_versions = get_prop(version, "game_versions")?;
    if is_nullish(&game_versions) {
        return Ok(false);
    }
    let minecraft_version = get_prop(target, "minecraftVersion")?;
    if !js_includes(&game_versions, &minecraft_version)? {
        return Ok(false);
    }
    if is_string_eq(kind, "mod") || is_string_eq(kind, "modpack") {
        let loader = get_prop(target, "loader")?;
        if !truthy(&loader) || is_string_eq(&loader, "vanilla") {
            return Ok(false);
        }
        let loaders = get_prop(version, "loaders")?;
        if is_nullish(&loaders) || !js_includes(&loaders, &loader)? {
            return Ok(false);
        }
    }
    if is_string_eq(kind, "shader") {
        let shader_loaders = get_prop(target, "shaderLoaders")?;
        let length = if is_nullish(&shader_loaders) {
            undefined()
        } else {
            get_prop(&shader_loaders, "length")?
        };
        if truthy(&length) {
            let loaders = get_prop(version, "loaders")?;
            let empty: Vec<Value> = Vec::new();
            let declared_source: &[Value] = match &loaders {
                Value::Array(items) => items,
                v if is_nullish(v) => &empty,
                _ => {
                    return Err(
                        "TypeError: (version.loaders ?? []).filter is not a function".to_string(),
                    );
                }
            };
            let mut declared: Vec<Value> = Vec::new();
            for loader in declared_source {
                let text = to_js_string(loader)?.to_lowercase();
                if matches!(text.as_str(), "iris" | "optifine" | "canvas" | "vanilla") {
                    declared.push(loader.clone());
                }
            }
            if !declared.is_empty() {
                let mut any = false;
                for loader in &declared {
                    if js_includes(&shader_loaders, loader)? {
                        any = true;
                        break;
                    }
                }
                if !any {
                    return Ok(false);
                }
            }
        }
    }
    Ok(truthy(&primary_file_value(version)?))
}

/// Port of isVersionCompatible (lib/modrinth.js:323).
pub fn is_version_compatible(version: Value, target: Value, kind: Value) -> Result<Value, String> {
    Ok(Value::Bool(is_compatible(&version, &target, &kind)?))
}

fn days_from_civil(year: i64, month: i64, day: i64) -> i64 {
    let y = if month <= 2 { year - 1 } else { year };
    let era = if y >= 0 { y } else { y - 399 } / 400;
    let yoe = y - era * 400;
    let mp = (month + 9) % 12;
    let doy = (153 * mp + 2) / 5 + day - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146097 + doe - 719468
}

fn days_in_month(year: i64, month: i64) -> i64 {
    match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 => {
            if (year % 4 == 0 && year % 100 != 0) || year % 400 == 0 {
                29
            } else {
                28
            }
        }
        _ => 0,
    }
}

fn read_digits(bytes: &[u8], at: &mut usize, count: usize) -> Option<u32> {
    let start = *at;
    if start + count > bytes.len() {
        return None;
    }
    let mut value: u32 = 0;
    for &byte in &bytes[start..start + count] {
        if !byte.is_ascii_digit() {
            return None;
        }
        value = value * 10 + u32::from(byte - b'0');
    }
    *at += count;
    Some(value)
}

fn parse_iso_date(text: &str) -> Option<f64> {
    let bytes = text.as_bytes();
    if bytes.len() < 4 || !bytes[..4].iter().all(u8::is_ascii_digit) {
        return None;
    }
    let mut at = 0usize;
    let year = i64::from(read_digits(bytes, &mut at, 4)?);
    let mut month: i64 = 1;
    let mut day: i64 = 1;
    if bytes.get(at) == Some(&b'-') {
        at += 1;
        month = i64::from(read_digits(bytes, &mut at, 2)?);
        if bytes.get(at) == Some(&b'-') {
            at += 1;
            day = i64::from(read_digits(bytes, &mut at, 2)?);
        }
    }
    if !(1..=12).contains(&month) || day < 1 || day > days_in_month(year, month) {
        return None;
    }
    let dates_ms = days_from_civil(year, month, day) as f64 * 86_400_000.0;
    if at == bytes.len() {
        return Some(dates_ms);
    }
    if bytes[at] != b'T' && bytes[at] != b' ' {
        return None;
    }
    at += 1;
    let hour = i64::from(read_digits(bytes, &mut at, 2)?);
    if bytes.get(at) != Some(&b':') {
        return None;
    }
    at += 1;
    let minute = i64::from(read_digits(bytes, &mut at, 2)?);
    let mut second: i64 = 0;
    if bytes.get(at) == Some(&b':') {
        at += 1;
        second = i64::from(read_digits(bytes, &mut at, 2)?);
    }
    let mut millis: i64 = 0;
    if bytes.get(at) == Some(&b'.') {
        at += 1;
        let start = at;
        while bytes.get(at).is_some_and(u8::is_ascii_digit) {
            at += 1;
        }
        if at == start {
            return None;
        }
        let fraction = &text[start..at];
        let mut digits: String = fraction.chars().take(3).collect();
        while digits.len() < 3 {
            digits.push('0');
        }
        millis = digits.parse().ok()?;
    }
    if minute > 59 || second > 59 || hour > 24 {
        return None;
    }
    if hour == 24 && (minute != 0 || second != 0 || millis != 0) {
        return None;
    }
    let mut offset_minutes: i64 = 0;
    if at < bytes.len() {
        match bytes[at] {
            b'Z' | b'z' => {
                at += 1;
            }
            b'+' | b'-' => {
                let sign: i64 = if bytes[at] == b'-' { -1 } else { 1 };
                at += 1;
                let hour_offset = i64::from(read_digits(bytes, &mut at, 2)?);
                if bytes.get(at) == Some(&b':') {
                    at += 1;
                }
                let minute_offset = i64::from(read_digits(bytes, &mut at, 2)?);
                offset_minutes = sign * (hour_offset * 60 + minute_offset);
            }
            _ => return None,
        }
    }
    if at != bytes.len() {
        return None;
    }
    Some(
        dates_ms + f64::from((hour * 3600 + minute * 60 + second) as i32) * 1000.0 + millis as f64
            - offset_minutes as f64 * 60_000.0,
    )
}

fn date_parse(text: &str) -> f64 {
    parse_iso_date(text.trim()).unwrap_or(f64::NAN)
}

fn sort_by_published_desc(items: &mut [Value]) -> Result<(), String> {
    let mut times: Vec<f64> = Vec::with_capacity(items.len());
    for item in items.iter() {
        let value = get_prop(item, "date_published")?;
        let text = if is_nullish(&value) {
            String::new()
        } else {
            to_js_string(&value)?
        };
        let time = date_parse(&text);
        times.push(if time.is_nan() { 0.0 } else { time });
    }
    let mut order: Vec<usize> = (0..items.len()).collect();
    js::sort(&mut order, |a, b| times[*b] - times[*a]);
    let sorted: Vec<Value> = order.iter().map(|index| items[*index].clone()).collect();
    for (slot, value) in items.iter_mut().zip(sorted) {
        *slot = value;
    }
    Ok(())
}

/// Port of listCompatibleVersions (lib/modrinth.js:338).
pub fn list_compatible_versions(
    versions: Value,
    target: Value,
    kind: Value,
    arg3: Value,
) -> Result<Value, String> {
    let options = if is_undef(&arg3) {
        obj(Vec::new())
    } else {
        arg3
    };
    if options.is_null() {
        return Err("TypeError: Cannot read properties of null (reading 'allowBeta')".to_string());
    }
    let allow_beta = truthy(&get_prop(&options, "allowBeta")?);
    let prefer_beta = truthy(&get_prop(&options, "preferBeta")?);
    let all: Vec<Value> = match &versions {
        Value::Array(items) => items.clone(),
        value if is_nullish(value) => Vec::new(),
        _ => return Err("TypeError: (versions ?? []).filter is not a function".to_string()),
    };
    let mut compatible: Vec<Value> = Vec::new();
    for version in all {
        if is_compatible(&version, &target, &kind)? {
            compatible.push(version);
        }
    }
    let mut stable: Vec<Value> = Vec::new();
    let mut prerelease: Vec<Value> = Vec::new();
    for version in &compatible {
        let version_type = get_prop(version, "version_type")?;
        if is_string_eq(&version_type, "release") {
            stable.push(version.clone());
        } else {
            prerelease.push(version.clone());
        }
    }
    sort_by_published_desc(&mut stable)?;
    sort_by_published_desc(&mut prerelease)?;
    if prefer_beta {
        let mut out = prerelease;
        out.extend(stable);
        return Ok(arr(out));
    }
    if allow_beta {
        sort_by_published_desc(&mut compatible)?;
        return Ok(arr(compatible));
    }
    Ok(arr(stable))
}

/// Port of pickLatestCompatible (lib/modrinth.js:349).
pub fn pick_latest_compatible(
    versions: Value,
    target: Value,
    kind: Value,
    options: Value,
) -> Result<Value, String> {
    let list = list_compatible_versions(versions, target, kind, options)?;
    match list {
        Value::Array(items) => Ok(items.into_iter().next().unwrap_or(Value::Null)),
        _ => Ok(Value::Null),
    }
}

/// Port of buildSearchFacets (lib/modrinth.js:354).
pub fn build_search_facets(kind: Value, target: Value) -> Result<Value, String> {
    let key = to_js_string(&kind)?;
    let project_type = match key.as_str() {
        "mod" | "shader" | "resourcepack" | "modpack" => key.clone(),
        _ => return Ok(Value::Null),
    };
    let mut facets: Vec<Value> = vec![arr(vec![Value::String(format!(
        "project_type:{project_type}"
    ))])];
    let valid = optional_get(&target, "valid")?;
    if truthy(&valid) {
        let minecraft_version = get_prop(&target, "minecraftVersion")?;
        if truthy(&minecraft_version) {
            facets.push(arr(vec![Value::String(format!(
                "versions:{}",
                to_js_string(&minecraft_version)?
            ))]));
        }
        if is_string_eq(&kind, "mod") || is_string_eq(&kind, "modpack") {
            let loader = get_prop(&target, "loader")?;
            if truthy(&loader) && !is_string_eq(&loader, "vanilla") {
                facets.push(arr(vec![Value::String(format!(
                    "categories:{}",
                    to_js_string(&loader)?
                ))]));
            }
        }
        if is_string_eq(&kind, "shader") {
            let shader_loaders = get_prop(&target, "shaderLoaders")?;
            let length = if is_nullish(&shader_loaders) {
                undefined()
            } else {
                get_prop(&shader_loaders, "length")?
            };
            if truthy(&length) {
                let Value::Array(loaders) = &shader_loaders else {
                    return Err("TypeError: target.shaderLoaders.map is not a function".to_string());
                };
                let mut mapped: Vec<Value> = Vec::with_capacity(loaders.len());
                for loader in loaders {
                    mapped.push(Value::String(format!(
                        "categories:{}",
                        to_js_string(loader)?
                    )));
                }
                facets.push(arr(mapped));
            }
        }
        if is_string_eq(&kind, "resourcepack") {
            facets.push(arr(vec![Value::String("categories:minecraft".to_string())]));
        }
    }
    let text = serde_json::to_string(&arr(facets)).map_err(|e| format!("TypeError: {e}"))?;
    Ok(Value::String(text))
}

fn spread_iterable(value: &Value) -> Result<Vec<Value>, String> {
    match value {
        Value::Array(items) => Ok(items.clone()),
        _ if is_js_string(value) => {
            let text = string_text(value).unwrap_or_default();
            Ok(text.chars().map(|c| Value::String(c.to_string())).collect())
        }
        Value::Object(o) => {
            if let Some(Value::Array(items)) = marker(o, "$set") {
                return Ok(items.clone());
            }
            Err("TypeError: target.shaderLoaders is not iterable".to_string())
        }
        _ => Err("TypeError: target.shaderLoaders is not iterable".to_string()),
    }
}

/// Port of buildVersionFilters (lib/modrinth.js:374).
pub fn build_version_filters(kind: Value, target: Value) -> Result<Value, String> {
    let valid = optional_get(&target, "valid")?;
    if !truthy(&valid) {
        return Ok(obj(Vec::new()));
    }
    let minecraft_version = get_prop(&target, "minecraftVersion")?;
    let game_versions = if truthy(&minecraft_version) {
        arr(vec![minecraft_version])
    } else {
        arr(Vec::new())
    };
    let loaders = if is_string_eq(&kind, "mod") || is_string_eq(&kind, "modpack") {
        let loader = get_prop(&target, "loader")?;
        let list = if truthy(&loader) && !is_string_eq(&loader, "vanilla") {
            vec![loader]
        } else {
            Vec::new()
        };
        Some(arr(list))
    } else if is_string_eq(&kind, "shader") {
        let shader_loaders = get_prop(&target, "shaderLoaders")?;
        let length = if is_nullish(&shader_loaders) {
            undefined()
        } else {
            get_prop(&shader_loaders, "length")?
        };
        if truthy(&length) {
            Some(arr(spread_iterable(&shader_loaders)?))
        } else {
            None
        }
    } else {
        None
    };
    let mut entries = vec![("gameVersions", game_versions)];
    if let Some(loaders) = loaders {
        entries.push(("loaders", loaders));
    }
    Ok(obj(entries))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn strips_markdown_links_and_images() {
        let out = markdown_to_plain(json!("[![a](img)](link) [b](c) **x**")).unwrap();
        assert_eq!(out, json!("b x"));
        let out = markdown_to_plain(json!(
            "# T

> q

---

**b**"
        ))
        .unwrap();
        assert_eq!(
            out,
            json!(
                "T
q

b"
            )
        );
    }

    #[test]
    fn builds_shader_facets_and_filters() {
        let target = json!({"valid": true, "minecraftVersion": "1.21.1", "shaderLoaders": ["iris", "optifine"]});
        assert_eq!(
            build_search_facets(json!("shader"), target.clone()).unwrap(),
            json!(
                "[[\"project_type:shader\"],[\"versions:1.21.1\"],[\"categories:iris\",\"categories:optifine\"]]"
            )
        );
        assert_eq!(
            build_version_filters(json!("shader"), target).unwrap(),
            json!({"gameVersions": ["1.21.1"], "loaders": ["iris", "optifine"]})
        );
    }

    #[test]
    fn picks_newest_release() {
        let versions = json!([
            {"id": "a", "version_type": "release", "game_versions": ["1.21.1"], "loaders": ["fabric"], "date_published": "2025-01-01T00:00:00Z", "files": [{"url": "u"}]},
            {"id": "b", "version_type": "beta", "game_versions": ["1.21.1"], "loaders": ["fabric"], "date_published": "2025-02-01T00:00:00Z", "files": [{"url": "u"}]}
        ]);
        let target = json!({"valid": true, "minecraftVersion": "1.21.1", "loader": "fabric"});
        let latest = pick_latest_compatible(versions, target, json!("mod"), json!({})).unwrap();
        assert_eq!(latest["id"], json!("a"));
    }
}
