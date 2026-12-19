//! The Rust port of `lib/zip.js`.
//!
//! Ports the pure ZIP helpers: `crc32`, `listZipEntries`, `validateZipLimits`,
//! `readZipEntry`, `findWorldRoot` and `buildZip`. `extractZipEntries` stays in JavaScript
//! because it performs filesystem side effects.

#![forbid(unsafe_code)]

use std::io::{Read, Write};

use serde_json::{Map, Value};

use crate::{js, utf16};

const EOCD_SIG: u32 = 0x0605_4b50;
const CENTRAL_SIG: u32 = 0x0201_4b50;
const LOCAL_SIG: u32 = 0x0403_4b50;
const UINT32_MAX: u32 = 0xffff_ffff;
const DEFAULT_MAX_ARCHIVE_BYTES: f64 = 1024.0 * 1024.0 * 1024.0;
const DEFAULT_MAX_ARCHIVE_ENTRIES: f64 = 20000.0;

// ---- small JS value helpers ---------------------------------------------------------------

fn is_marker(value: &Value, key: &str) -> bool {
    value
        .as_object()
        .is_some_and(|object| object.len() == 1 && object.contains_key(key))
}

fn marker_bytes(value: &Value, key: &str) -> Option<Vec<u8>> {
    let object = value.as_object()?;
    if object.len() != 1 {
        return None;
    }
    let items = object.get(key)?.as_array()?;
    Some(
        items
            .iter()
            .map(|item| item.as_u64().unwrap_or(0) as u8)
            .collect(),
    )
}

fn buffer_value(bytes: &[u8]) -> Value {
    let items: Vec<Value> = bytes.iter().map(|byte| Value::from(*byte)).collect();
    let mut object = Map::new();
    object.insert("$buffer".to_string(), Value::Array(items));
    Value::Object(object)
}

fn field(value: &Value, key: &str) -> Value {
    value.get(key).cloned().unwrap_or_else(js::undefined)
}

fn js_ws(c: char) -> bool {
    matches!(c,
        '\u{9}'..='\u{d}' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'..='\u{200a}'
        | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}' | '\u{feff}')
}

fn trim_js(text: &str) -> &str {
    text.trim_matches(js_ws)
}

fn trim_end_js(text: &str) -> &str {
    text.trim_end_matches(js_ws)
}

fn collapse_ws(text: &str) -> String {
    let mut out = String::new();
    let mut in_space = false;
    for c in text.chars() {
        if js_ws(c) {
            if !in_space {
                out.push(' ');
                in_space = true;
            }
        } else {
            out.push(c);
            in_space = false;
        }
    }
    out
}

fn string_to_number(text: &str) -> f64 {
    let trimmed = trim_js(text);
    if trimmed.is_empty() {
        return 0.0;
    }
    if trimmed == "Infinity" || trimmed == "+Infinity" {
        return f64::INFINITY;
    }
    if trimmed == "-Infinity" {
        return f64::NEG_INFINITY;
    }
    for (prefix, radix) in [
        ("0x", 16u32),
        ("0X", 16),
        ("0b", 2),
        ("0B", 2),
        ("0o", 8),
        ("0O", 8),
    ] {
        if let Some(rest) = trimmed.strip_prefix(prefix) {
            return u128::from_str_radix(rest, radix)
                .map(|value| value as f64)
                .unwrap_or(f64::NAN);
        }
    }
    if trimmed
        .chars()
        .any(|c| c.is_ascii_alphabetic() && c != 'e' && c != 'E')
    {
        return f64::NAN;
    }
    trimmed.parse::<f64>().unwrap_or(f64::NAN)
}

fn to_number(value: &Value) -> f64 {
    if let Some(number) = js::as_number(value) {
        return number;
    }
    match value {
        Value::Null => 0.0,
        Value::Bool(flag) => {
            if *flag {
                1.0
            } else {
                0.0
            }
        }
        Value::String(text) => string_to_number(text),
        Value::Array(items) => string_to_number(&array_to_string(items)),
        _ => f64::NAN,
    }
}

fn array_to_string(items: &[Value]) -> String {
    items
        .iter()
        .map(|item| {
            if item.is_null() || js::is_undefined(item) {
                String::new()
            } else {
                js_string(item)
            }
        })
        .collect::<Vec<_>>()
        .join(",")
}

fn js_string(value: &Value) -> String {
    if let Some(number) = js::as_number(value) {
        return js::number_to_string(number);
    }
    match value {
        Value::Null => "null".to_string(),
        Value::Bool(flag) => flag.to_string(),
        Value::String(text) => text.clone(),
        Value::Array(items) => array_to_string(items),
        Value::Object(_) => {
            if js::is_undefined(value) {
                "undefined".to_string()
            } else {
                "[object Object]".to_string()
            }
        }
        Value::Number(_) => String::new(),
    }
}

fn js_truthy(value: &Value) -> bool {
    if let Some(number) = js::as_number(value) {
        return number != 0.0 && !number.is_nan();
    }
    match value {
        Value::Null => false,
        Value::Bool(flag) => *flag,
        Value::String(text) => !text.is_empty(),
        Value::Object(_) => !js::is_undefined(value),
        _ => true,
    }
}

fn to_int32(number: f64) -> i32 {
    if !number.is_finite() || number == 0.0 {
        return 0;
    }
    let truncated = number.trunc();
    let modulo = truncated.rem_euclid(4_294_967_296.0);
    (modulo as u32) as i32
}

fn strict_eq_num(value: &Value, number: f64) -> bool {
    matches!(value, Value::Number(n) if n.as_f64() == Some(number))
}

fn strict_eq(left: &Value, right: &Value) -> bool {
    match (left, right) {
        (Value::Number(a), Value::Number(b)) => a.as_f64() == b.as_f64(),
        (Value::String(a), Value::String(b)) => a == b,
        (Value::Bool(a), Value::Bool(b)) => a == b,
        (Value::Null, Value::Null) => true,
        (Value::Object(_), Value::Object(_)) => js::is_undefined(left) && js::is_undefined(right),
        _ => false,
    }
}

fn nullish(value: &Value, fallback: Value) -> Value {
    if value.is_null() || js::is_undefined(value) {
        fallback
    } else {
        value.clone()
    }
}

fn options_or_default(options: Option<Value>) -> Value {
    match options {
        Some(value) if !js::is_undefined(&value) => value,
        _ => Value::Object(Map::new()),
    }
}

// ---- little-endian helpers ----------------------------------------------------------------

fn read_u16(data: &[u8], at: usize) -> u16 {
    u16::from_le_bytes([data[at], data[at + 1]])
}

fn read_u32(data: &[u8], at: usize) -> u32 {
    u32::from_le_bytes([data[at], data[at + 1], data[at + 2], data[at + 3]])
}

fn push_u16(out: &mut Vec<u8>, value: u16) {
    out.extend_from_slice(&value.to_le_bytes());
}

fn push_u32(out: &mut Vec<u8>, value: u32) {
    out.extend_from_slice(&value.to_le_bytes());
}

// ---- path helpers -------------------------------------------------------------------------

fn normalize_zip_path(raw: &Value) -> Result<String, String> {
    let Value::String(raw_text) = raw else {
        return Err("压缩包中包含无效路径。".to_string());
    };
    let replaced = raw_text.replace('\\', "/").replace('\0', "");
    if replaced.is_empty() {
        return Err("压缩包中包含空路径。".to_string());
    }
    let chars: Vec<char> = replaced.chars().collect();
    if replaced.starts_with('/')
        || (chars.len() >= 2 && chars[0].is_ascii_alphabetic() && chars[1] == ':')
    {
        return Err(format!("压缩包包含绝对路径：{raw_text}"));
    }
    let mut parts: Vec<&str> = Vec::new();
    for part in replaced.split('/') {
        if part.is_empty() || part == "." {
            continue;
        }
        if part == ".." {
            return Err(format!("压缩包包含上级目录跳转：{raw_text}"));
        }
        parts.push(part);
    }
    if parts.is_empty() {
        return Err("压缩包中包含空路径。".to_string());
    }
    Ok(parts.join("/"))
}

fn extname(name: &str) -> String {
    let Some(dot) = name.rfind('.') else {
        return String::new();
    };
    if dot == 0 {
        return String::new();
    }
    if name.chars().all(|c| c == '.') && name.len() == 2 {
        return String::new();
    }
    name[dot..].to_string()
}

fn windows_reserved(stem: &str) -> bool {
    let lower = stem.to_ascii_lowercase();
    let head = lower.split('.').next().unwrap_or("");
    matches!(head, "con" | "prn" | "aux" | "nul")
        || (head.len() == 4
            && (head.starts_with("com") || head.starts_with("lpt"))
            && matches!(head.as_bytes()[3], b'1'..=b'9'))
}

fn safe_file_name(raw: &str, fallback: &str) -> String {
    let slashed = raw.replace('\\', "/");
    let value = slashed.rsplit('/').next().unwrap_or("").to_string();
    let mut cleaned = String::new();
    for c in value.chars() {
        if matches!(c, '<' | '>' | ':' | '"' | '|' | '?' | '*') || (c as u32) <= 0x1f {
            cleaned.push('_');
        } else {
            cleaned.push(c);
        }
    }
    let collapsed = collapse_ws(&cleaned);
    let trimmed = trim_js(&collapsed);
    let stripped = trimmed.trim_end_matches(['.', ' ']).to_string();
    if stripped.is_empty() || stripped == "." || stripped == ".." {
        return fallback.to_string();
    }
    let extension = extname(&stripped);
    let mut stem = if extension.is_empty() {
        stripped.clone()
    } else {
        stripped[..stripped.len() - extension.len()].to_string()
    };
    if stem.is_empty() {
        stem = fallback.to_string();
    }
    if windows_reserved(&stem) {
        stem = format!("_{stem}");
    }
    let extension_units = utf16::units(&extension).len();
    let max_stem = 24usize.max(120usize.saturating_sub(extension_units));
    let stem_units = utf16::units(&stem);
    if stem_units.len() > max_stem {
        let sliced = utf16::slice(&stem_units, 0, max_stem);
        stem = trim_end_js(&sliced).to_string();
    }
    if stem.is_empty() {
        stem = fallback.to_string();
    }
    format!("{stem}{extension}")
}

// ---- crc32 --------------------------------------------------------------------------------

/// Port of `crc32` (`lib/zip.js:26`).
pub fn crc32(data: Value) -> Result<Value, String> {
    let bytes = crc_input_bytes(&data)?;
    Ok(Value::from(crc32fast::hash(&bytes)))
}

fn crc_input_bytes(value: &Value) -> Result<Vec<u8>, String> {
    if let Some(bytes) = marker_bytes(value, "$buffer").or_else(|| marker_bytes(value, "$bytes")) {
        return Ok(bytes);
    }
    match value {
        Value::String(text) => Ok(text
            .encode_utf16()
            .map(|unit| {
                let ch = char::from_u32(unit as u32).unwrap_or('\u{fffd}');
                let number = string_to_number(&ch.to_string());
                (to_int32(number) & 0xff) as u8
            })
            .collect()),
        Value::Array(items) => Ok(items
            .iter()
            .map(|item| (to_int32(to_number(item)) & 0xff) as u8)
            .collect()),
        Value::Null => {
            Err("TypeError: Cannot read properties of null (reading 'length')".to_string())
        }
        Value::Object(_) if js::is_undefined(value) => {
            Err("TypeError: Cannot read properties of undefined (reading 'length')".to_string())
        }
        _ => Ok(Vec::new()),
    }
}

fn to_buffer(value: &Value) -> Result<Vec<u8>, String> {
    if let Some(bytes) = marker_bytes(value, "$buffer").or_else(|| marker_bytes(value, "$bytes")) {
        return Ok(bytes);
    }
    match value {
        Value::String(text) => Ok(text.as_bytes().to_vec()),
        Value::Array(items) => Ok(items
            .iter()
            .map(|item| (to_int32(to_number(item)) & 0xff) as u8)
            .collect()),
        Value::Null => Err(
            "TypeError: The first argument must be of type string or an instance of Buffer, ArrayBuffer, or Array or an Array-like Object. Received null".to_string(),
        ),
        Value::Bool(flag) => Err(format!(
            "TypeError: The first argument must be of type string or an instance of Buffer, ArrayBuffer, or Array or an Array-like Object. Received type boolean ({flag})"
        )),
        Value::Number(number) => Err(format!(
            "TypeError: The first argument must be of type string or an instance of Buffer, ArrayBuffer, or Array or an Array-like Object. Received type number ({})",
            js::number_to_string(number.as_f64().unwrap_or(0.0))
        )),
        _ => Err(
            "TypeError: The first argument must be of type string or an instance of Buffer, ArrayBuffer, or Array or an Array-like Object. Received an instance of Object".to_string(),
        ),
    }
}

// ---- listZipEntries -----------------------------------------------------------------------

/// Port of `listZipEntries` (`lib/zip.js:35`).
pub fn list_zip_entries(buffer: Value) -> Result<Value, String> {
    let data = to_buffer(&buffer)?;
    Ok(Value::Array(parse_zip_entries(&data)?))
}

fn parse_zip_entries(data: &[u8]) -> Result<Vec<Value>, String> {
    let length = data.len();
    if length < 22 {
        return Err("压缩包太小，不是有效的 ZIP 文件。".to_string());
    }
    let minimum = length.saturating_sub(65557);
    let mut eocd: Option<usize> = None;
    let mut fallback: Option<usize> = None;
    let mut offset = length - 22;
    loop {
        if read_u32(data, offset) == EOCD_SIG {
            let comment_length = read_u16(data, offset + 20) as usize;
            if offset + 22 + comment_length == length {
                if fallback.is_none() {
                    fallback = Some(offset);
                }
                let candidate_entries = read_u16(data, offset + 10) as u64;
                let candidate_size = read_u32(data, offset + 12) as u64;
                let candidate_offset = read_u32(data, offset + 16) as u64;
                let valid = candidate_entries == 0xffff
                    || candidate_size == UINT32_MAX as u64
                    || candidate_offset == UINT32_MAX as u64
                    || (candidate_offset + candidate_size <= offset as u64
                        && (candidate_entries == 0
                            || (candidate_offset + 4 <= offset as u64
                                && read_u32(data, candidate_offset as usize) == CENTRAL_SIG)));
                if valid {
                    eocd = Some(offset);
                    break;
                }
            }
        }
        if offset == minimum {
            break;
        }
        offset -= 1;
    }
    let eocd = match eocd.or(fallback) {
        Some(found) => found,
        None => return Err("找不到 ZIP 目录记录。".to_string()),
    };
    let disk = read_u16(data, eocd + 4);
    let central_disk = read_u16(data, eocd + 6);
    let disk_entries = read_u16(data, eocd + 8);
    let entry_count = read_u16(data, eocd + 10);
    let central_size = read_u32(data, eocd + 12);
    let central_offset = read_u32(data, eocd + 16);
    if disk != 0 || central_disk != 0 || disk_entries != entry_count {
        return Err("不支持分卷 ZIP 压缩包。".to_string());
    }
    if entry_count == 0xffff || central_size == UINT32_MAX || central_offset == UINT32_MAX {
        return Err("此 ZIP64 压缩包过大，当前版本暂不支持。".to_string());
    }
    if central_offset as u64 + central_size as u64 > eocd as u64 {
        return Err("ZIP 目录记录已损坏。".to_string());
    }
    let mut entries: Vec<Value> = Vec::new();
    let mut at: u64 = central_offset as u64;
    for _ in 0..entry_count {
        if at + 46 > length as u64 || read_u32(data, at as usize) != CENTRAL_SIG {
            return Err("ZIP 中央目录条目已损坏。".to_string());
        }
        let position = at as usize;
        let flags = read_u16(data, position + 8);
        let method = read_u16(data, position + 10);
        let crc = read_u32(data, position + 16);
        let compressed_size = read_u32(data, position + 20);
        let uncompressed_size = read_u32(data, position + 24);
        let name_length = read_u16(data, position + 28) as usize;
        let extra_length = read_u16(data, position + 30) as usize;
        let comment_length = read_u16(data, position + 32) as usize;
        let external_attributes = read_u32(data, position + 38);
        let local_header_offset = read_u32(data, position + 42);
        if compressed_size == UINT32_MAX
            || uncompressed_size == UINT32_MAX
            || local_header_offset == UINT32_MAX
        {
            return Err("此 ZIP64 压缩包过大，当前版本暂不支持。".to_string());
        }
        let entry_size = 46u64 + name_length as u64 + extra_length as u64 + comment_length as u64;
        if at + entry_size > length as u64 {
            return Err("ZIP 中央目录名称已损坏。".to_string());
        }
        let raw_name =
            String::from_utf8_lossy(&data[position + 46..position + 46 + name_length]).into_owned();
        let unix_mode = ((external_attributes >> 16) & 0xffff) as u16;
        let is_directory = raw_name.ends_with('/') || raw_name.ends_with('\\');
        let name = normalize_zip_path(&Value::String(raw_name.clone()))?;
        let mut entry = Map::new();
        entry.insert("name".to_string(), Value::String(name));
        entry.insert("rawName".to_string(), Value::String(raw_name));
        entry.insert("flags".to_string(), Value::from(flags));
        entry.insert("method".to_string(), Value::from(method));
        entry.insert("crc".to_string(), Value::from(crc));
        entry.insert("compressedSize".to_string(), Value::from(compressed_size));
        entry.insert(
            "uncompressedSize".to_string(),
            Value::from(uncompressed_size),
        );
        entry.insert(
            "localHeaderOffset".to_string(),
            Value::from(local_header_offset),
        );
        entry.insert("isDirectory".to_string(), Value::Bool(is_directory));
        entry.insert(
            "isSymlink".to_string(),
            Value::Bool((unix_mode & 0o170000) == 0o120000),
        );
        entry.insert("unixMode".to_string(), Value::from(unix_mode));
        entries.push(Value::Object(entry));
        at += entry_size;
    }
    Ok(entries)
}

// ---- validateZipLimits --------------------------------------------------------------------

/// Port of `validateZipLimits` (`lib/zip.js:116`).
pub fn validate_zip_limits(entries: Value, options: Option<Value>) -> Result<Value, String> {
    let opts = options_or_default(options);
    let max_entries = nullish(
        &field(&opts, "maxEntries"),
        json_number(DEFAULT_MAX_ARCHIVE_ENTRIES),
    );
    let max_bytes = nullish(
        &field(&opts, "maxBytes"),
        json_number(DEFAULT_MAX_ARCHIVE_BYTES),
    );
    let Some(items) = entries.as_array() else {
        return Err("TypeError: entries is not iterable".to_string());
    };
    if items.len() as f64 > to_number(&max_entries) {
        return Err(format!(
            "压缩包条目超过上限（{}）。",
            js_string(&max_entries)
        ));
    }
    let mut total = 0.0f64;
    for entry in items {
        let flags = field(entry, "flags");
        if to_int32(to_number(&flags)) & 1 != 0 {
            return Err("不支持加密 ZIP 压缩包。".to_string());
        }
        let is_symlink = field(entry, "isSymlink");
        if js_truthy(&is_symlink) {
            return Err(format!(
                "压缩包包含符号链接：{}",
                js_string(&field(entry, "rawName"))
            ));
        }
        let method = field(entry, "method");
        if !strict_eq_num(&method, 0.0) && !strict_eq_num(&method, 8.0) {
            return Err(format!(
                "压缩包使用了不支持的压缩算法（{}）。",
                js_string(&method)
            ));
        }
        total += to_number(&field(entry, "uncompressedSize"));
        if total > to_number(&max_bytes) {
            return Err("压缩包解压后的总大小超过上限。".to_string());
        }
    }
    Ok(js::number(total))
}

fn json_number(number: f64) -> Value {
    js::number(number)
}

// ---- readZipEntry -------------------------------------------------------------------------

/// Port of `readZipEntry` (`lib/zip.js:138`).
pub fn read_zip_entry(
    buffer: Value,
    entry: Value,
    options: Option<Value>,
) -> Result<Value, String> {
    let data = match marker_bytes(&buffer, "$buffer") {
        Some(bytes) => bytes,
        None => {
            let message = match &buffer {
                Value::Null => "Cannot read properties of null (reading 'length')".to_string(),
                Value::Object(_) if js::is_undefined(&buffer) => {
                    "Cannot read properties of undefined (reading 'length')".to_string()
                }
                _ => "buffer.readUInt32LE is not a function".to_string(),
            };
            return Err(format!("TypeError: {message}"));
        }
    };
    if js_truthy(&field(&entry, "isDirectory")) {
        return Ok(buffer_value(&[]));
    }
    let flags = field(&entry, "flags");
    if to_int32(to_number(&flags)) & 1 != 0 {
        return Err("不支持加密 ZIP 压缩包。".to_string());
    }
    let raw_name = field(&entry, "rawName");
    if js_truthy(&field(&entry, "isSymlink")) {
        return Err(format!("压缩包包含符号链接：{}", js_string(&raw_name)));
    }
    let opts = options_or_default(options);
    let max_entry = to_number(&nullish(
        &field(&opts, "maxEntryBytes"),
        json_number(DEFAULT_MAX_ARCHIVE_BYTES),
    ));
    let uncompressed_size = field(&entry, "uncompressedSize");
    let compressed_size = field(&entry, "compressedSize");
    let method = field(&entry, "method");
    if to_number(&uncompressed_size) > max_entry {
        return Err(format!("压缩包中的文件过大：{}", js_string(&raw_name)));
    }
    if strict_eq_num(&method, 0.0) && !strict_eq(&compressed_size, &uncompressed_size) {
        return Err(format!(
            "存储条目的压缩与解压大小不一致：{}",
            js_string(&raw_name)
        ));
    }
    let local_number = to_number(&field(&entry, "localHeaderOffset"));
    let local = if local_number.is_finite() && local_number >= 0.0 && local_number.fract() == 0.0 {
        local_number as usize
    } else {
        usize::MAX
    };
    if local.checked_add(30).is_none_or(|end| end > data.len())
        || read_u32(&data, local) != LOCAL_SIG
    {
        return Err(format!("ZIP 文件头已损坏：{}", js_string(&raw_name)));
    }
    let name_length = read_u16(&data, local + 26) as usize;
    let extra_length = read_u16(&data, local + 28) as usize;
    let start = local + 30 + name_length + extra_length;
    let compressed_number = to_number(&compressed_size);
    let compressed_length = if compressed_number.is_finite() && compressed_number > 0.0 {
        compressed_number as usize
    } else {
        0
    };
    let end = start.saturating_add(compressed_length);
    if end > data.len() {
        return Err(format!("ZIP 文件数据不完整：{}", js_string(&raw_name)));
    }
    let compressed = &data[start..end];
    let result = if strict_eq_num(&method, 0.0) {
        compressed.to_vec()
    } else if strict_eq_num(&method, 8.0) {
        let limit = to_number(&uncompressed_size).max(1.0);
        match inflate_raw(compressed, limit) {
            Ok(bytes) => bytes,
            Err(()) => return Err(format!("解压失败：{}", js_string(&raw_name))),
        }
    } else {
        return Err(format!("不支持的 ZIP 压缩算法（{}）。", js_string(&method)));
    };
    if !strict_eq_num(&uncompressed_size, result.len() as f64) {
        return Err(format!(
            "解压后的大小与目录不一致：{}",
            js_string(&raw_name)
        ));
    }
    if !strict_eq_num(&field(&entry, "crc"), crc32fast::hash(&result) as f64) {
        return Err(format!("CRC 校验失败：{}", js_string(&raw_name)));
    }
    Ok(buffer_value(&result))
}

fn inflate_raw(compressed: &[u8], max_output: f64) -> Result<Vec<u8>, ()> {
    let limit = if max_output.is_finite() && max_output >= 0.0 {
        max_output.trunc() as usize
    } else {
        usize::MAX
    };
    let decoder = flate2::read::DeflateDecoder::new(compressed);
    let mut limited = decoder.take((limit as u64).saturating_add(1));
    let mut out = Vec::new();
    limited.read_to_end(&mut out).map_err(|_| ())?;
    if out.len() > limit {
        return Err(());
    }
    Ok(out)
}

// ---- findWorldRoot ------------------------------------------------------------------------

/// Port of `findWorldRoot` (`lib/zip.js:211`).
pub fn find_world_root(entries: Value) -> Result<Value, String> {
    let Some(items) = entries.as_array() else {
        return Err("TypeError: entries.filter is not a function".to_string());
    };
    let mut candidates: Vec<(Value, String)> = Vec::new();
    for entry in items {
        if js_truthy(&field(entry, "isDirectory")) {
            continue;
        }
        let name_value = field(entry, "name");
        let Value::String(name) = name_value else {
            return Err(
                "TypeError: Cannot read properties of undefined (reading 'toLowerCase')"
                    .to_string(),
            );
        };
        let lower = name.to_lowercase();
        if lower == "level.dat" || lower.ends_with("/level.dat") {
            candidates.push((entry.clone(), name));
        }
    }
    candidates.sort_by(|(_, left), (_, right)| {
        let left_depth = left.split('/').count();
        let right_depth = right.split('/').count();
        left_depth
            .cmp(&right_depth)
            .then_with(|| utf16::units(left).len().cmp(&utf16::units(right).len()))
            .then_with(|| locale_compare(left, right))
    });
    let Some((_, level_name)) = candidates.first() else {
        return Err("这个 ZIP 里没有找到 level.dat，无法识别为地图存档。".to_string());
    };
    let prefix = if level_name.to_lowercase() == "level.dat" {
        String::new()
    } else {
        format!("{}/", &level_name[..level_name.len() - "/level.dat".len()])
    };
    let selected: Vec<Value> = items
        .iter()
        .filter(|entry| {
            let name = js_string(&field(entry, "name"));
            name == *level_name || name.starts_with(&prefix)
        })
        .cloned()
        .collect();
    let suggested = if prefix.is_empty() {
        Value::Null
    } else {
        let parts: Vec<&str> = prefix.split('/').collect();
        let raw = if parts.len() >= 2 {
            parts[parts.len() - 2]
        } else {
            ""
        };
        Value::String(safe_file_name(raw, "world"))
    };
    let mut root = Map::new();
    root.insert("prefix".to_string(), Value::String(prefix));
    root.insert("entries".to_string(), Value::Array(selected));
    root.insert("suggestedName".to_string(), suggested);
    Ok(Value::Object(root))
}

fn locale_compare(left: &str, right: &str) -> std::cmp::Ordering {
    left.to_lowercase()
        .cmp(&right.to_lowercase())
        .then_with(|| left.cmp(right))
}

// ---- buildZip -----------------------------------------------------------------------------

/// Port of `buildZip` (`lib/zip.js:229`).
pub fn build_zip(inputs: Value) -> Result<Value, String> {
    if inputs.is_null() || js::is_undefined(&inputs) {
        return Err("TypeError: Cannot convert undefined or null to object".to_string());
    }
    let pairs: Vec<(Value, Value)> = match &inputs {
        Value::Array(items) => items
            .iter()
            .map(|item| (field(item, "name"), field(item, "data")))
            .collect(),
        Value::Object(map) => map
            .iter()
            .map(|(name, data)| (Value::String(name.clone()), data.clone()))
            .collect(),
        _ => Vec::new(),
    };
    let mut local_parts: Vec<u8> = Vec::new();
    let mut central_parts: Vec<u8> = Vec::new();
    let mut offset: u64 = 0;
    let mut entry_count: u64 = 0;
    for (name_value, data_value) in pairs {
        let clean_name = normalize_zip_path(&name_value)?;
        if clean_name.is_empty() {
            continue;
        }
        let name_bytes = clean_name.into_bytes();
        let raw = if is_marker(&data_value, "$buffer") {
            marker_bytes(&data_value, "$buffer").unwrap_or_default()
        } else {
            let text = if data_value.is_null() || js::is_undefined(&data_value) {
                String::new()
            } else {
                js_string(&data_value)
            };
            text.into_bytes()
        };
        let deflated = if raw.len() > 64 {
            Some(deflate_raw(&raw)?)
        } else {
            None
        };
        let use_deflate = deflated.as_ref().is_some_and(|d| d.len() < raw.len());
        let payload: &[u8] = match (&deflated, use_deflate) {
            (Some(d), true) => d,
            _ => &raw,
        };
        let method: u16 = if use_deflate { 8 } else { 0 };
        let crc = crc32fast::hash(&raw);
        let mut local = Vec::with_capacity(30);
        push_u32(&mut local, LOCAL_SIG);
        push_u16(&mut local, 20);
        push_u16(&mut local, 0x0800);
        push_u16(&mut local, method);
        push_u16(&mut local, 0);
        push_u16(&mut local, 0);
        push_u32(&mut local, crc);
        push_u32(&mut local, payload.len() as u32);
        push_u32(&mut local, raw.len() as u32);
        push_u16(&mut local, name_bytes.len() as u16);
        push_u16(&mut local, 0);
        local_parts.extend_from_slice(&local);
        local_parts.extend_from_slice(&name_bytes);
        local_parts.extend_from_slice(payload);

        let mut central = Vec::with_capacity(46);
        push_u32(&mut central, CENTRAL_SIG);
        push_u16(&mut central, 20);
        push_u16(&mut central, 20);
        push_u16(&mut central, 0x0800);
        push_u16(&mut central, method);
        push_u16(&mut central, 0);
        push_u16(&mut central, 0);
        push_u32(&mut central, crc);
        push_u32(&mut central, payload.len() as u32);
        push_u32(&mut central, raw.len() as u32);
        push_u16(&mut central, name_bytes.len() as u16);
        push_u16(&mut central, 0);
        push_u16(&mut central, 0);
        push_u16(&mut central, 0);
        push_u16(&mut central, 0);
        push_u32(&mut central, 0);
        push_u32(&mut central, offset as u32);
        central_parts.extend_from_slice(&central);
        central_parts.extend_from_slice(&name_bytes);

        offset += (local.len() + name_bytes.len() + payload.len()) as u64;
        entry_count += 1;
    }
    if entry_count > 0xffff || offset > 0xffff_ffff {
        return Err("生成的压缩包超出标准 ZIP32 上限。".to_string());
    }
    let central_size = central_parts.len();
    let mut end = Vec::with_capacity(22);
    push_u32(&mut end, EOCD_SIG);
    push_u16(&mut end, 0);
    push_u16(&mut end, 0);
    push_u16(&mut end, entry_count as u16);
    push_u16(&mut end, entry_count as u16);
    push_u32(&mut end, central_size as u32);
    push_u32(&mut end, offset as u32);
    push_u16(&mut end, 0);
    let mut output = Vec::with_capacity(local_parts.len() + central_parts.len() + end.len());
    output.extend_from_slice(&local_parts);
    output.extend_from_slice(&central_parts);
    output.extend_from_slice(&end);
    Ok(buffer_value(&output))
}

fn deflate_raw(raw: &[u8]) -> Result<Vec<u8>, String> {
    let mut encoder = flate2::write::DeflateEncoder::new(Vec::new(), flate2::Compression::new(6));
    encoder
        .write_all(raw)
        .map_err(|error| format!("Error: {error}"))?;
    encoder.finish().map_err(|error| format!("Error: {error}"))
}

// ---- tests --------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn buffer(bytes: &[u8]) -> Value {
        buffer_value(bytes)
    }

    #[test]
    fn crc_matches_standard_vector() {
        assert_eq!(
            crc32(buffer(b"123456789")).unwrap(),
            Value::from(0xcbf4_3926u32)
        );
        assert_eq!(crc32(buffer(b"")).unwrap(), Value::from(0u32));
    }

    #[test]
    fn build_and_read_round_trip_store_and_deflate() {
        let big = vec![b'A'; 400];
        let inputs = json!([
            {"name": "a/hello.txt", "data": "hello world"},
            {"name": "big.txt", "data": buffer(&big)},
        ]);
        let zip = build_zip(inputs).unwrap();
        let entries = list_zip_entries(zip.clone()).unwrap();
        let items = entries.as_array().unwrap();
        assert_eq!(items.len(), 2);
        assert_eq!(items[0]["method"], Value::from(0u16));
        assert_eq!(items[1]["method"], Value::from(8u16));
        let hello = read_zip_entry(zip.clone(), items[0].clone(), None).unwrap();
        assert_eq!(hello, buffer(b"hello world"));
        let result = read_zip_entry(zip.clone(), items[1].clone(), None).unwrap();
        assert_eq!(result, buffer(&big));
    }

    #[test]
    fn rejects_traversal_and_absolute_paths() {
        for name in ["../evil.txt", "C:/evil.txt", "/evil.txt"] {
            let error = build_zip(json!([{"name": name, "data": "x"}])).unwrap_err();
            assert!(error.contains("压缩包包含"), "{error}");
        }
    }

    #[test]
    fn enforces_limits_and_reports_exact_messages() {
        let zip = build_zip(json!([{"name": "a.txt", "data": "hello"}])).unwrap();
        let entries = list_zip_entries(zip.clone()).unwrap();
        assert_eq!(
            validate_zip_limits(entries.clone(), Some(json!({"maxEntries": 0}))).unwrap_err(),
            "压缩包条目超过上限（0）。"
        );
        assert_eq!(
            validate_zip_limits(entries.clone(), Some(json!({"maxBytes": 2}))).unwrap_err(),
            "压缩包解压后的总大小超过上限。"
        );
        assert_eq!(
            validate_zip_limits(entries.clone(), None).unwrap(),
            Value::from(5u32)
        );
        let mut bad_crc = entries.as_array().unwrap()[0].clone();
        bad_crc["crc"] = json!(0);
        assert_eq!(
            read_zip_entry(zip.clone(), bad_crc, None).unwrap_err(),
            "CRC 校验失败：a.txt"
        );
        let mut bad_method = entries.as_array().unwrap()[0].clone();
        bad_method["method"] = json!(99);
        assert_eq!(
            read_zip_entry(zip.clone(), bad_method, None).unwrap_err(),
            "不支持的 ZIP 压缩算法（99）。"
        );
    }

    #[test]
    fn recognizes_world_root_and_safe_name() {
        let zip = build_zip(json!([
            {"name": "a?b/level.dat", "data": "level"},
            {"name": "a?b/region/r.0.0.mca", "data": "region"},
            {"name": "other.txt", "data": "x"},
        ]))
        .unwrap();
        let entries = list_zip_entries(zip).unwrap();
        let root = find_world_root(entries).unwrap();
        assert_eq!(root["prefix"], "a?b/");
        assert_eq!(root["suggestedName"], "a_b");
        assert_eq!(root["entries"].as_array().unwrap().len(), 2);
    }

    #[test]
    fn rejects_zip64_markers() {
        let mut zip = vec![0u8; 22];
        zip[0..4].copy_from_slice(&EOCD_SIG.to_le_bytes());
        zip[8..10].copy_from_slice(&0xffffu16.to_le_bytes());
        zip[10..12].copy_from_slice(&0xffffu16.to_le_bytes());
        assert_eq!(
            list_zip_entries(buffer(&zip)).unwrap_err(),
            "此 ZIP64 压缩包过大，当前版本暂不支持。"
        );
        assert_eq!(
            list_zip_entries(buffer(&[1, 2, 3])).unwrap_err(),
            "压缩包太小，不是有效的 ZIP 文件。"
        );
    }

    #[test]
    fn normalizes_entry_names() {
        let zip = build_zip(json!([{"name": "./a//b\\c.txt", "data": "x"}])).unwrap();
        let entries = list_zip_entries(zip).unwrap();
        assert_eq!(entries.as_array().unwrap()[0]["name"], "a/b/c.txt");
    }
}
