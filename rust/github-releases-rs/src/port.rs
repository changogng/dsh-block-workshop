//! The Rust port of lib/github-releases.js (pure functions only).

#![forbid(unsafe_code)]

use serde_json::{Map, Value, json};
use url::Url;

fn property<'a>(value: &'a Value, key: &str) -> Option<&'a Value> {
    match value {
        Value::Object(map) => {
            if map.len() == 1
                && let Some(inner) = map.get("$object").and_then(Value::as_object)
            {
                return inner.get(key);
            }
            map.get(key)
        }
        _ => None,
    }
}

fn is_nullish(value: &Value) -> bool {
    value.is_null() || crate::js::is_undefined(value)
}

fn units(text: &str) -> Vec<u16> {
    text.encode_utf16().collect()
}

// JS String(value) for the JSON values this bridge passes.
fn string_units(value: &Value) -> Vec<u16> {
    if let Some(found) = crate::js::string_units(value) {
        return found;
    }
    if crate::js::is_undefined(value) {
        return units("undefined");
    }
    match value {
        Value::Null => units("null"),
        Value::Bool(boolean) => units(if *boolean { "true" } else { "false" }),
        Value::Number(number) => units(&crate::js::number_to_string(
            number.as_f64().unwrap_or(f64::NAN),
        )),
        Value::String(text) => text.encode_utf16().collect(),
        Value::Array(items) => {
            let mut out = Vec::new();
            for (index, item) in items.iter().enumerate() {
                if index > 0 {
                    out.push(u16::from(b','));
                }
                if !is_nullish(item) {
                    out.extend(string_units(item));
                }
            }
            out
        }
        Value::Object(map) => {
            if map.len() == 1 {
                if let Some(marker) = map.get("$num").and_then(Value::as_str) {
                    match marker {
                        "NaN" => return units("NaN"),
                        "Infinity" => return units("Infinity"),
                        "-Infinity" => return units("-Infinity"),
                        "-0" => return units("0"),
                        _ => {}
                    }
                }
                if let Some(marker) = map.get("$bigint") {
                    match marker {
                        Value::String(text) => return text.encode_utf16().collect(),
                        Value::Number(number) => return units(&number.to_string()),
                        _ => {}
                    }
                }
            }
            units("[object Object]")
        }
    }
}

fn string_or_empty(value: Option<&Value>) -> Vec<u16> {
    match value {
        Some(found) if !is_nullish(found) => string_units(found),
        _ => Vec::new(),
    }
}

fn string_or_default(value: Option<&Value>, fallback: &str) -> Vec<u16> {
    match value {
        Some(found) if !is_nullish(found) => string_units(found),
        _ => fallback.encode_utf16().collect(),
    }
}

fn truthy(value: &Value) -> bool {
    if crate::js::is_undefined(value) {
        return false;
    }
    if let Some(number) = crate::js::as_number(value) {
        return number != 0.0 && !number.is_nan();
    }
    if let Some(found) = crate::js::string_units(value) {
        return !found.is_empty();
    }
    match value {
        Value::Null => false,
        Value::Bool(boolean) => *boolean,
        Value::Number(number) => number.as_f64().is_some_and(|n| n != 0.0 && !n.is_nan()),
        Value::String(text) => !text.is_empty(),
        Value::Array(_) | Value::Object(_) => true,
    }
}

fn is_js_whitespace(unit: u16) -> bool {
    matches!(
        unit,
        0x0009 | 0x000A | 0x000B | 0x000C | 0x000D | 0x0020 | 0x00A0 | 0x1680 | 0x2000
            ..=0x200A | 0x2028 | 0x2029 | 0x202F | 0x205F | 0x3000 | 0xFEFF
    )
}

// JS String.prototype.trim (includes U+FEFF and excludes U+0085).
fn trim_units(units: &[u16]) -> &[u16] {
    let mut start = 0;
    let mut end = units.len();
    while start < end && is_js_whitespace(units[start]) {
        start += 1;
    }
    while end > start && is_js_whitespace(units[end - 1]) {
        end -= 1;
    }
    &units[start..end]
}

fn is_cased(character: char) -> bool {
    character.is_uppercase() || character.is_lowercase()
}

fn is_case_ignorable(character: char) -> bool {
    let point = character as u32;
    matches!(point, 0x0027 | 0x00AD | 0x2019)
        || (0x0300..=0x036F).contains(&point)
        || (0x1AB0..=0x1AFF).contains(&point)
        || (0x1DC0..=0x1DFF).contains(&point)
        || (0x20D0..=0x20FF).contains(&point)
        || (0xFE20..=0xFE2F).contains(&point)
        || (0x200B..=0x200F).contains(&point)
        || (0x202A..=0x202E).contains(&point)
        || (0x2060..=0x206F).contains(&point)
        || (0xFE00..=0xFE0F).contains(&point)
        || (0xE0100..=0xE01EF).contains(&point)
}

fn cased_before(decoded: &[Result<char, u16>], index: usize) -> bool {
    let mut cursor = index;
    while cursor > 0 {
        cursor -= 1;
        match decoded[cursor] {
            Ok(character) => {
                if is_case_ignorable(character) {
                    continue;
                }
                return is_cased(character);
            }
            Err(_) => return false,
        }
    }
    false
}

fn cased_after(decoded: &[Result<char, u16>], index: usize) -> bool {
    let mut cursor = index + 1;
    while cursor < decoded.len() {
        if let Ok(character) = decoded[cursor] {
            if is_case_ignorable(character) {
                cursor += 1;
                continue;
            }
            return is_cased(character);
        }
        return false;
    }
    false
}

// JS String.prototype.toLowerCase, including full case mappings and the Final_Sigma rule.
fn lower_units(input: &[u16]) -> Vec<u16> {
    let mut decoded: Vec<Result<char, u16>> = Vec::with_capacity(input.len());
    let mut index = 0;
    while index < input.len() {
        let unit = input[index];
        if (0xD800..=0xDBFF).contains(&unit)
            && index + 1 < input.len()
            && (0xDC00..=0xDFFF).contains(&input[index + 1])
        {
            let point =
                0x10000 + (((unit as u32) - 0xD800) << 10) + ((input[index + 1] as u32) - 0xDC00);
            decoded.push(char::from_u32(point).ok_or(unit));
            index += 2;
        } else if (0xD800..=0xDFFF).contains(&unit) {
            decoded.push(Err(unit));
            index += 1;
        } else {
            decoded.push(char::from_u32(unit as u32).ok_or(unit));
            index += 1;
        }
    }
    let mut out: Vec<u16> = Vec::with_capacity(input.len());
    for (at, item) in decoded.iter().enumerate() {
        match item {
            Err(unit) => out.push(*unit),
            Ok(character) => {
                if *character == '\u{03A3}' {
                    let final_sigma = cased_before(&decoded, at) && !cased_after(&decoded, at);
                    out.push(if final_sigma { 0x03C2 } else { 0x03C3 });
                } else {
                    let mut buffer = [0u16; 2];
                    for mapped in character.to_lowercase() {
                        out.extend_from_slice(mapped.encode_utf16(&mut buffer));
                    }
                }
            }
        }
    }
    out
}

fn starts_with_units(haystack: &[u16], needle: &[u16]) -> bool {
    haystack.len() >= needle.len() && haystack[..needle.len()] == *needle
}

fn ends_with_ascii(haystack: &[u16], suffix: &str) -> bool {
    let tail: Vec<u16> = suffix.encode_utf16().collect();
    haystack.len() >= tail.len() && haystack[haystack.len() - tail.len()..] == tail[..]
}

fn is_ascii_digit(unit: u16) -> bool {
    (b'0' as u16..=b'9' as u16).contains(&unit)
}

fn is_ascii_alnum(unit: u16) -> bool {
    matches!(unit, 0x30..=0x39 | 0x41..=0x5A | 0x61..=0x7A)
}

fn valid_owner(units: &[u16]) -> bool {
    if units.is_empty() || units.len() > 39 || !is_ascii_alnum(units[0]) {
        return false;
    }
    units[1..]
        .iter()
        .all(|&unit| is_ascii_alnum(unit) || unit == b'-' as u16)
}

fn valid_repo(units: &[u16]) -> bool {
    if units.is_empty() || units.len() > 100 {
        return false;
    }
    if units.len() == 1 && units[0] == b'.' as u16 {
        return false;
    }
    if units.len() == 2 && units[0] == b'.' as u16 && units[1] == b'.' as u16 {
        return false;
    }
    units.iter().all(|&unit| {
        is_ascii_alnum(unit) || unit == b'.' as u16 || unit == b'_' as u16 || unit == b'-' as u16
    })
}

fn radix_number(digits: &str, radix: u32) -> f64 {
    if let Ok(number) = u128::from_str_radix(digits, radix) {
        return number as f64;
    }
    let mut out = 0.0f64;
    for byte in digits.bytes() {
        let digit = (byte as char).to_digit(radix).unwrap_or(0) as f64;
        out = out * f64::from(radix) + digit;
    }
    out
}

fn valid_decimal(text: &str) -> bool {
    let bytes = text.as_bytes();
    let mut index = 0;
    if index < bytes.len() && (bytes[index] == b'+' || bytes[index] == b'-') {
        index += 1;
    }
    let mut integer_digits = 0;
    while index < bytes.len() && bytes[index].is_ascii_digit() {
        index += 1;
        integer_digits += 1;
    }
    let mut fraction_digits = 0;
    if index < bytes.len() && bytes[index] == b'.' {
        index += 1;
        while index < bytes.len() && bytes[index].is_ascii_digit() {
            index += 1;
            fraction_digits += 1;
        }
    }
    if integer_digits == 0 && fraction_digits == 0 {
        return false;
    }
    if index < bytes.len() && (bytes[index] == b'e' || bytes[index] == b'E') {
        index += 1;
        if index < bytes.len() && (bytes[index] == b'+' || bytes[index] == b'-') {
            index += 1;
        }
        let exponent_start = index;
        while index < bytes.len() && bytes[index].is_ascii_digit() {
            index += 1;
        }
        if index == exponent_start {
            return false;
        }
    }
    index == bytes.len()
}

fn number_from_string_units(input: &[u16]) -> f64 {
    let text = String::from_utf16_lossy(trim_units(input));
    if text.is_empty() {
        return 0.0;
    }
    match text.as_str() {
        "Infinity" | "+Infinity" => return f64::INFINITY,
        "-Infinity" => return f64::NEG_INFINITY,
        _ => {}
    }
    if let Some(rest) = text.strip_prefix("0x").or_else(|| text.strip_prefix("0X")) {
        if rest.is_empty() || !rest.bytes().all(|byte| byte.is_ascii_hexdigit()) {
            return f64::NAN;
        }
        return radix_number(rest, 16);
    }
    if let Some(rest) = text.strip_prefix("0o").or_else(|| text.strip_prefix("0O")) {
        if rest.is_empty() || !rest.bytes().all(|byte| (b'0'..=b'7').contains(&byte)) {
            return f64::NAN;
        }
        return radix_number(rest, 8);
    }
    if let Some(rest) = text.strip_prefix("0b").or_else(|| text.strip_prefix("0B")) {
        if rest.is_empty() || !rest.bytes().all(|byte| byte == b'0' || byte == b'1') {
            return f64::NAN;
        }
        return radix_number(rest, 2);
    }
    if !valid_decimal(&text) {
        return f64::NAN;
    }
    let mut normal = text.clone();
    let sign_len = usize::from(normal.starts_with('+') || normal.starts_with('-'));
    if normal.as_bytes().get(sign_len) == Some(&b'.') {
        normal.insert(sign_len, '0');
    }
    if let Some(dot) = normal.find('.') {
        let tail_ok = normal
            .as_bytes()
            .get(dot + 1)
            .is_some_and(|byte| byte.is_ascii_digit());
        if !tail_ok {
            normal.insert(dot + 1, '0');
        }
    }
    normal.parse::<f64>().unwrap_or(f64::NAN)
}

fn number_value(input: &Value) -> f64 {
    if let Some(number) = crate::js::as_number(input) {
        return number;
    }
    if crate::js::is_undefined(input) {
        return f64::NAN;
    }
    if let Some(found) = crate::js::string_units(input) {
        return number_from_string_units(&found);
    }
    match input {
        Value::Null => 0.0,
        Value::Bool(boolean) => {
            if *boolean {
                1.0
            } else {
                0.0
            }
        }
        Value::Number(number) => number.as_f64().unwrap_or(f64::NAN),
        Value::Array(_) => number_from_string_units(&string_units(input)),
        _ => f64::NAN,
    }
}

fn match_glob_units(text: &[u16], pattern: &[u16]) -> bool {
    let mut text_index = 0;
    let mut pattern_index = 0;
    let mut star_index: Option<usize> = None;
    let mut match_index = 0;
    while text_index < text.len() {
        if pattern_index < pattern.len()
            && (pattern[pattern_index] == b'?' as u16 || pattern[pattern_index] == text[text_index])
        {
            text_index += 1;
            pattern_index += 1;
        } else if pattern_index < pattern.len() && pattern[pattern_index] == b'*' as u16 {
            star_index = Some(pattern_index);
            match_index = text_index;
            pattern_index += 1;
        } else if let Some(star) = star_index {
            pattern_index = star + 1;
            match_index += 1;
            text_index = match_index;
        } else {
            return false;
        }
    }
    while pattern_index < pattern.len() && pattern[pattern_index] == b'*' as u16 {
        pattern_index += 1;
    }
    pattern_index == pattern.len()
}

fn eligible_units(lower: &[u16]) -> bool {
    if !ends_with_ascii(lower, ".jar") {
        return false;
    }
    for suffix in ["-sources.jar", "-dev.jar", "-javadoc.jar", "-api.jar"] {
        if ends_with_ascii(lower, suffix) {
            return false;
        }
    }
    true
}

fn version_match(input: &[u16]) -> Option<Vec<u16>> {
    let is_suffix = |unit: u16| {
        is_ascii_alnum(unit) || unit == b'.' as u16 || unit == b'_' as u16 || unit == b'-' as u16
    };
    let mut start = 0;
    while start < input.len() {
        if !is_ascii_digit(input[start]) {
            start += 1;
            continue;
        }
        let mut cursor = start;
        while cursor < input.len() && is_ascii_digit(input[cursor]) {
            cursor += 1;
        }
        let mut groups = 0;
        while groups < 3 && cursor < input.len() && input[cursor] == b'.' as u16 {
            let mut next = cursor + 1;
            let digit_start = next;
            while next < input.len() && is_ascii_digit(input[next]) {
                next += 1;
            }
            if next == digit_start {
                break;
            }
            cursor = next;
            groups += 1;
        }
        if groups > 0 {
            let mut end = cursor;
            if end < input.len() && input[end] == b'-' as u16 {
                let mut next = end + 1;
                let suffix_start = next;
                while next < input.len() && is_suffix(input[next]) {
                    next += 1;
                }
                if next > suffix_start {
                    end = next;
                }
            }
            return Some(input[start..end].to_vec());
        }
        start += 1;
    }
    None
}

struct Binding {
    owner: Vec<u16>,
    repo: Vec<u16>,
    asset_glob: Vec<u16>,
    version_prefix: Vec<u16>,
    include_prerelease: bool,
}

impl Binding {
    fn to_value(&self) -> Value {
        let mut map = Map::new();
        map.insert("type".into(), Value::String("github-release".into()));
        map.insert("owner".into(), crate::js::utf16_string(&self.owner));
        map.insert("repo".into(), crate::js::utf16_string(&self.repo));
        map.insert(
            "assetGlob".into(),
            crate::js::utf16_string(&self.asset_glob),
        );
        map.insert(
            "versionPrefix".into(),
            crate::js::utf16_string(&self.version_prefix),
        );
        map.insert(
            "includePrerelease".into(),
            Value::Bool(self.include_prerelease),
        );
        Value::Object(map)
    }
}

fn validate_binding(binding: &Value) -> Result<Binding, String> {
    let owner_all = string_or_default(property(binding, "owner"), "");
    let owner = trim_units(&owner_all).to_vec();
    let repo_all = string_or_default(property(binding, "repo"), "");
    let repo = trim_units(&repo_all).to_vec();
    let glob_all = string_or_default(property(binding, "assetGlob"), "*.jar");
    let asset_glob = trim_units(&glob_all).to_vec();
    let prefix_all = string_or_default(property(binding, "versionPrefix"), "");
    let prefix_trimmed = trim_units(&prefix_all);
    let version_prefix = prefix_trimmed[..prefix_trimmed.len().min(40)].to_vec();

    if !valid_owner(&owner) {
        return Err("GitHub 仓库所有者格式无效。".into());
    }
    if !valid_repo(&repo) {
        return Err("GitHub 仓库名格式无效。".into());
    }
    if asset_glob.is_empty() || asset_glob.len() > 128 {
        return Err("资产匹配规则长度必须在 1 到 128 个字符之间。".into());
    }
    let wildcards = asset_glob
        .iter()
        .filter(|&&unit| unit == b'*' as u16 || unit == b'?' as u16)
        .count();
    if wildcards > 8 {
        return Err("资产匹配规则最多允许 8 个通配符。".into());
    }
    let include_prerelease = property(binding, "includePrerelease").is_some_and(truthy);
    Ok(Binding {
        owner,
        repo,
        asset_glob,
        version_prefix,
        include_prerelease,
    })
}

const GITHUB_RESERVED_OWNERS: [&str; 32] = [
    "about",
    "account",
    "apps",
    "blog",
    "collections",
    "contact",
    "customer-stories",
    "enterprise",
    "events",
    "explore",
    "features",
    "gist",
    "issues",
    "join",
    "login",
    "marketplace",
    "new",
    "notifications",
    "organizations",
    "orgs",
    "pricing",
    "pulls",
    "readme",
    "search",
    "security",
    "settings",
    "signup",
    "site",
    "solutions",
    "sponsors",
    "topics",
    "trending",
];

// Port of isAllowedGitHubHost (lib/github-releases.js:29).
pub fn is_allowed_git_hub_host(hostname: Value) -> Result<Value, String> {
    let lowered = lower_units(&string_units(&hostname));
    let text = String::from_utf16_lossy(&lowered);
    Ok(Value::Bool(matches!(
        text.as_str(),
        "github.com"
            | "api.github.com"
            | "objects.githubusercontent.com"
            | "release-assets.githubusercontent.com"
    )))
}

// Port of validateGitHubUrl (lib/github-releases.js:34).
pub fn validate_git_hub_url(raw_url: Value) -> Result<Value, String> {
    let text = String::from_utf16_lossy(&string_units(&raw_url));
    let url = Url::parse(&text).map_err(|_| "GitHub 下载或接口地址无效。".to_string())?;
    if url.scheme() != "https" {
        return Err("GitHub 来源仅允许 HTTPS 地址。".into());
    }
    if !url.username().is_empty() || url.password().is_some_and(|password| !password.is_empty()) {
        return Err("GitHub 地址不能包含用户名或密码。".into());
    }
    if url.port().is_some_and(|port| port != 443) {
        return Err("GitHub 地址不允许使用非标准端口。".into());
    }
    let hostname = url.host_str().unwrap_or("");
    if !matches!(
        hostname,
        "github.com"
            | "api.github.com"
            | "objects.githubusercontent.com"
            | "release-assets.githubusercontent.com"
    ) {
        return Err(format!("拒绝访问非受信任的 GitHub 主机：{hostname}"));
    }
    Ok(json!({}))
}

// Port of validateGitHubBinding (lib/github-releases.js:60).
pub fn validate_git_hub_binding(binding: Value) -> Result<Value, String> {
    Ok(validate_binding(&binding)?.to_value())
}

// Port of matchAssetGlob (lib/github-releases.js:91).
pub fn match_asset_glob(file_name: Value, glob_pattern: Value) -> Result<Value, String> {
    let text = lower_units(&string_or_empty(Some(&file_name)));
    let pattern = lower_units(&string_or_empty(Some(&glob_pattern)));
    Ok(Value::Bool(match_glob_units(&text, &pattern)))
}

// Port of isEligibleModJarAsset (lib/github-releases.js:118).
pub fn is_eligible_mod_jar_asset(asset_name: Value) -> Result<Value, String> {
    let lower = lower_units(&string_or_empty(Some(&asset_name)));
    Ok(Value::Bool(eligible_units(&lower)))
}

// Port of extractVersionFromRelease (lib/github-releases.js:124).
pub fn extract_version_from_release(
    release: Value,
    asset_name: Value,
    options: Value,
) -> Result<Value, String> {
    let raw_tag_all = string_or_empty(property(&release, "tag_name"));
    let raw_tag = trim_units(&raw_tag_all).to_vec();

    let prefix_value: Option<&Value> = if options.is_null() {
        return Err("TypeError: Cannot read properties of null (reading 'versionPrefix')".into());
    } else if crate::js::is_undefined(&options) {
        None
    } else {
        property(&options, "versionPrefix")
    };
    let prefix_is_truthy = prefix_value.is_some_and(truthy);
    let mut cleaned = raw_tag.clone();
    if prefix_is_truthy {
        let Some(prefix) = prefix_value else {
            return Err("TypeError: versionPrefix.toLowerCase is not a function".into());
        };
        let Some(prefix_units) = crate::js::string_units(prefix) else {
            return Err("TypeError: versionPrefix.toLowerCase is not a function".into());
        };
        let prefix_lower = lower_units(&prefix_units);
        let cleaned_lower = lower_units(&cleaned);
        if starts_with_units(&cleaned_lower, &prefix_lower) {
            let cut = prefix_units.len().min(cleaned.len());
            cleaned = cleaned[cut..].to_vec();
        }
    }
    if cleaned.len() >= 2
        && (cleaned[0] == b'v' as u16 || cleaned[0] == b'V' as u16)
        && is_ascii_digit(cleaned[1])
    {
        cleaned.remove(0);
    }
    if let Some(found) = version_match(&cleaned) {
        return Ok(Value::String(String::from_utf16_lossy(&found)));
    }
    let name_for_match = string_or_empty(Some(&asset_name));
    if let Some(found) = version_match(&name_for_match) {
        return Ok(Value::String(String::from_utf16_lossy(&found)));
    }
    if !raw_tag.is_empty() {
        return Ok(crate::js::utf16_string(&raw_tag));
    }
    let fallback = string_or_default(Some(&asset_name), "unknown");
    Ok(crate::js::utf16_string(&fallback))
}

fn integrity_from_digest(digest: &[u16]) -> Option<Value> {
    let text = String::from_utf16_lossy(digest);
    if let Some(hash) = text.strip_prefix("sha256:")
        && hash.len() == 64
        && hash
            .bytes()
            .all(|b| b.is_ascii_hexdigit() && !b.is_ascii_uppercase())
    {
        return Some(json!({
            "hashVerified": true,
            "integrityStatus": "github-digest",
            "algorithm": "sha256",
            "expectedHash": hash,
            "sidecarUrl": null,
        }));
    }
    if let Some(hash) = text.strip_prefix("sha1:")
        && hash.len() == 40
        && hash
            .bytes()
            .all(|b| b.is_ascii_hexdigit() && !b.is_ascii_uppercase())
    {
        return Some(json!({
            "hashVerified": true,
            "integrityStatus": "github-digest",
            "algorithm": "sha1",
            "expectedHash": hash,
            "sidecarUrl": null,
        }));
    }
    None
}

// Port of resolveAssetIntegrity (lib/github-releases.js:143).
pub fn resolve_asset_integrity(asset: Value, all_assets: Value) -> Result<Value, String> {
    let digest = lower_units(trim_units(&string_or_empty(property(&asset, "digest"))));
    if let Some(result) = integrity_from_digest(&digest) {
        return Ok(result);
    }
    let base_name = lower_units(&string_or_empty(property(&asset, "name")));
    let assets: &[Value] = if crate::js::is_undefined(&all_assets) {
        &[]
    } else if let Value::Array(items) = &all_assets {
        items
    } else if all_assets.is_null() {
        return Err("TypeError: Cannot read properties of null (reading 'find')".into());
    } else {
        return Err("TypeError: allAssets.find is not a function".into());
    };
    for suffix in [".sha256", ".sha256sum"] {
        for item in assets {
            let mut expected = base_name.clone();
            expected.extend(units(suffix));
            let name = lower_units(&string_or_empty(property(item, "name")));
            if name == expected
                && let Some(url) = property(item, "browser_download_url").filter(|v| truthy(v))
            {
                return Ok(json!({
                    "hashVerified": false,
                    "integrityStatus": "sidecar-sha256",
                    "algorithm": "sha256",
                    "expectedHash": null,
                    "sidecarUrl": url.clone(),
                }));
            }
        }
    }
    for suffix in [".sha1", ".sha1sum"] {
        for item in assets {
            let mut expected = base_name.clone();
            expected.extend(units(suffix));
            let name = lower_units(&string_or_empty(property(item, "name")));
            if name == expected
                && let Some(url) = property(item, "browser_download_url").filter(|v| truthy(v))
            {
                return Ok(json!({
                    "hashVerified": false,
                    "integrityStatus": "sidecar-sha1",
                    "algorithm": "sha1",
                    "expectedHash": null,
                    "sidecarUrl": url.clone(),
                }));
            }
        }
    }
    Ok(json!({
        "hashVerified": false,
        "integrityStatus": "unverified-upstream-hash",
        "algorithm": null,
        "expectedHash": null,
        "sidecarUrl": null,
    }))
}

// Port of matchCandidatesFromReleases (lib/github-releases.js:357).
pub fn match_candidates_from_releases(releases: Value, binding: Value) -> Result<Value, String> {
    let valid = validate_binding(&binding)?;
    let lower_glob = lower_units(&valid.asset_glob);
    let undefined = crate::js::undefined();
    let mut candidates: Vec<Value> = Vec::new();
    let mut ambiguous: Vec<Value> = Vec::new();
    let release_items: &[Value] = match &releases {
        Value::Array(items) => items,
        _ => &[],
    };
    for release in release_items {
        if !truthy(release) || property(release, "draft").is_some_and(truthy) {
            continue;
        }
        if property(release, "prerelease").is_some_and(truthy) && !valid.include_prerelease {
            continue;
        }
        let assets: &[Value] = match property(release, "assets") {
            Some(Value::Array(items)) => items,
            _ => &[],
        };
        let matched: Vec<(&Value, &Value)> = assets
            .iter()
            .filter_map(|asset| {
                let name = property(asset, "name")?;
                let lower = lower_units(&string_or_empty(Some(name)));
                if eligible_units(&lower) && match_glob_units(&lower, &lower_glob) {
                    Some((asset, name))
                } else {
                    None
                }
            })
            .collect();
        if matched.is_empty() {
            continue;
        }
        if matched.len() > 1 {
            let mut entry = Map::new();
            entry.insert(
                "tag".into(),
                property(release, "tag_name")
                    .cloned()
                    .unwrap_or_else(crate::js::undefined),
            );
            entry.insert(
                "matchedAssets".into(),
                Value::Array(matched.iter().map(|(_, name)| (*name).clone()).collect()),
            );
            ambiguous.push(Value::Object(entry));
            continue;
        }
        let (asset, asset_name) = matched[0];
        let integrity = resolve_asset_integrity(asset.clone(), Value::Array(assets.to_vec()))?;
        let mut options = Map::new();
        options.insert(
            "versionPrefix".into(),
            crate::js::utf16_string(&valid.version_prefix),
        );
        let version_number = extract_version_from_release(
            release.clone(),
            asset_name.clone(),
            Value::Object(options),
        )?;
        let release_id_source = match property(release, "id") {
            Some(found) if !is_nullish(found) => found.clone(),
            _ => property(release, "tag_name")
                .cloned()
                .unwrap_or_else(crate::js::undefined),
        };
        let release_id = crate::js::utf16_string(&string_units(&release_id_source));
        let tag_name = crate::js::utf16_string(&string_or_empty(property(release, "tag_name")));
        let published_at = property(release, "published_at")
            .filter(|found| !is_nullish(found))
            .or_else(|| property(release, "created_at").filter(|found| !is_nullish(found)))
            .cloned()
            .unwrap_or(Value::Null);
        let size_number = number_value(property(asset, "size").unwrap_or(&undefined));
        let size = if size_number != 0.0 && !size_number.is_nan() {
            crate::js::number(size_number)
        } else {
            Value::from(0)
        };
        let download_url = property(asset, "browser_download_url")
            .cloned()
            .unwrap_or_else(crate::js::undefined);
        let html_url = property(release, "html_url")
            .filter(|found| !is_nullish(found))
            .cloned()
            .unwrap_or(Value::Null);
        let mut candidate = Map::new();
        candidate.insert("releaseId".into(), release_id);
        candidate.insert("tagName".into(), tag_name);
        candidate.insert("versionNumber".into(), version_number);
        candidate.insert(
            "prerelease".into(),
            Value::Bool(property(release, "prerelease").is_some_and(truthy)),
        );
        candidate.insert("publishedAt".into(), published_at);
        candidate.insert("fileName".into(), asset_name.clone());
        candidate.insert("downloadUrl".into(), download_url);
        candidate.insert("size".into(), size);
        candidate.insert("integrity".into(), integrity);
        candidate.insert("htmlUrl".into(), html_url);
        candidates.push(Value::Object(candidate));
    }
    let mut out = Map::new();
    out.insert("candidates".into(), Value::Array(candidates));
    out.insert("ambiguous".into(), Value::Array(ambiguous));
    Ok(Value::Object(out))
}

// Port of parseGitHubRepoUrl (lib/github-releases.js:404).
pub fn parse_git_hub_repo_url(raw_url: Value) -> Result<Value, String> {
    let input_all = string_or_empty(Some(&raw_url));
    let trimmed = trim_units(&input_all);
    let text = String::from_utf16_lossy(trimmed);
    let Ok(url) = Url::parse(&text) else {
        return Ok(Value::Null);
    };
    if url.scheme() != "https" && url.scheme() != "http" {
        return Ok(Value::Null);
    }
    if url
        .host_str()
        .is_none_or(|host| !host.eq_ignore_ascii_case("github.com"))
    {
        return Ok(Value::Null);
    }
    let path = url.path();
    let parts: Vec<&str> = path.split('/').filter(|part| !part.is_empty()).collect();
    if parts.len() < 2 {
        return Ok(Value::Null);
    }
    let owner = parts[0];
    let repo_with_suffix = parts[1];
    let repo = if repo_with_suffix.len() >= 4
        && repo_with_suffix[repo_with_suffix.len() - 4..].eq_ignore_ascii_case(".git")
    {
        &repo_with_suffix[..repo_with_suffix.len() - 4]
    } else {
        repo_with_suffix
    };
    if GITHUB_RESERVED_OWNERS.contains(&owner.to_ascii_lowercase().as_str()) {
        return Ok(Value::Null);
    }
    let owner_units = units(owner);
    let repo_units = units(repo);
    if !valid_owner(&owner_units) || !valid_repo(&repo_units) {
        return Ok(Value::Null);
    }
    let mut out = Map::new();
    out.insert("owner".into(), Value::String(owner.to_string()));
    out.insert("repo".into(), Value::String(repo.to_string()));
    out.insert(
        "url".into(),
        Value::String(format!("https://github.com/{owner}/{repo}")),
    );
    Ok(Value::Object(out))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lowercases_like_javascript() {
        assert_eq!(
            String::from_utf16_lossy(&lower_units(&units("GITHUB.COM"))),
            "github.com"
        );
        assert_eq!(String::from_utf16_lossy(&lower_units(&units("ΑΣ"))), "ας");
        assert_eq!(String::from_utf16_lossy(&lower_units(&units("ΟΣΑ"))), "οσα");
        assert_eq!(
            String::from_utf16_lossy(&lower_units(&units("İ"))),
            "i\u{307}"
        );
    }

    #[test]
    fn trims_like_javascript() {
        let all = units("\u{FEFF} a \u{85}");
        assert_eq!(String::from_utf16_lossy(trim_units(&all)), "a \u{85}");
        assert_eq!(
            String::from_utf16_lossy(&string_or_empty(Some(&Value::Null))),
            ""
        );
    }

    #[test]
    fn parses_numbers_like_javascript() {
        assert_eq!(number_from_string_units(&units("12")), 12.0);
        assert_eq!(number_from_string_units(&units("0x10")), 16.0);
        assert_eq!(number_from_string_units(&units(" 12 ")), 12.0);
        assert!(number_from_string_units(&units("12px")).is_nan());
        assert!(number_from_string_units(&units("Infinity")).is_infinite());
        assert_eq!(number_from_string_units(&units(".5")), 0.5);
        assert_eq!(number_from_string_units(&units("5.")), 5.0);
        assert_eq!(number_from_string_units(&units("1e2")), 100.0);
    }

    #[test]
    fn matches_globs() {
        assert!(match_glob_units(
            &lower_units(&units("arcana-1.4.2-1.20.1.jar")),
            &lower_units(&units("arcana-*-1.20.1.jar"))
        ));
        assert!(!match_glob_units(
            &lower_units(&units("arcana-1.4.2-1.21.1.jar")),
            &lower_units(&units("arcana-*-1.20.1.jar"))
        ));
        assert!(match_glob_units(&units("mod-v1.jar"), &units("mod-v?.jar")));
    }

    #[test]
    fn extracts_versions_and_ignores_suffixes() {
        assert_eq!(
            version_match(&units("release-1.2.3-beta.1")).map(|m| String::from_utf16_lossy(&m)),
            Some("1.2.3-beta.1".to_string())
        );
        assert_eq!(
            version_match(&units("1.2.3.4.5")).map(|m| String::from_utf16_lossy(&m)),
            Some("1.2.3.4".to_string())
        );
        assert!(eligible_units(&units("mod.jar")));
        assert!(!eligible_units(&units("mod-sources.jar")));
    }
}
