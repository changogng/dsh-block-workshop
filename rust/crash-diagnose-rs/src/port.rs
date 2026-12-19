//! The Rust port of analyzeCrashText from lib/crash-diagnose.js.

#![forbid(unsafe_code)]

use crate::js;
use regex::Regex;
use serde_json::{Map, Value, json};
use std::collections::HashSet;

/// JavaScript's whitespace class: WhiteSpace + LineTerminator, including U+FEFF, excluding U+0085.
const JWS: &str = r"\t\n\x0B\x0C\r \u{00A0}\u{1680}\u{2000}-\u{200A}\u{2028}\u{2029}\u{202F}\u{205F}\u{3000}\u{FEFF}";

fn rx(src: &str) -> Result<Regex, String> {
    let pat = src
        .replace("@WS@", &format!("[{JWS}]"))
        .replace("@NWS@", &format!("[^{JWS}]"))
        .replace("@WSC@", JWS);
    Regex::new(&pat).map_err(|e| e.to_string())
}

// ---------------------------------------------------------------------------------------------
// JavaScript string semantics over JSON values.

/// Lone UTF-16 surrogates, which Rust strings cannot hold, map to distinct scalars in the
/// supplementary private use area so regex matching can run on a Rust string. Converting back
/// restores the original UTF-16 code units.
const SURROGATE_BASE: u32 = 0xF_0000;

fn units_to_match_string(units: &[u16]) -> String {
    let mut s = String::new();
    let mut i = 0;
    while i < units.len() {
        let u = units[i];
        if (0xD800..=0xDBFF).contains(&u)
            && i + 1 < units.len()
            && (0xDC00..=0xDFFF).contains(&units[i + 1])
        {
            let cp = 0x10000 + (((u as u32 - 0xD800) << 10) | (units[i + 1] as u32 - 0xDC00));
            s.push(char::from_u32(cp).unwrap_or('\u{FFFD}'));
            i += 2;
        } else if (0xD800..=0xDFFF).contains(&u) {
            s.push(char::from_u32(SURROGATE_BASE + (u as u32 - 0xD800)).unwrap_or('\u{FFFD}'));
            i += 1;
        } else {
            s.push(char::from_u32(u as u32).unwrap_or('\u{FFFD}'));
            i += 1;
        }
    }
    s
}

fn units_of_match_string(s: &str) -> Vec<u16> {
    let mut out = Vec::new();
    for c in s.chars() {
        let cp = c as u32;
        if (SURROGATE_BASE..SURROGATE_BASE + 0x800).contains(&cp) {
            out.push((0xD800 + (cp - SURROGATE_BASE)) as u16);
        } else {
            let mut buf = [0u16; 2];
            out.extend_from_slice(c.encode_utf16(&mut buf));
        }
    }
    out
}

fn is_marker_key(k: &str) -> bool {
    matches!(
        k,
        "$undefined"
            | "$utf16"
            | "$num"
            | "$bigint"
            | "$date"
            | "$regexp"
            | "$bytes"
            | "$buffer"
            | "$map"
            | "$set"
            | "$object"
    )
}

fn is_marker(o: &Map<String, Value>) -> bool {
    o.len() == 1 && o.keys().next().is_some_and(|k| is_marker_key(k))
}

fn marker_units(v: &Value) -> Option<Vec<u16>> {
    let a = v.as_array()?;
    let mut out = Vec::with_capacity(a.len());
    for x in a {
        out.push(u16::try_from(x.as_u64()?).ok()?);
    }
    Some(out)
}

fn to_js_string(v: &Value) -> String {
    match v {
        Value::Null => "null".to_string(),
        Value::Bool(b) => b.to_string(),
        Value::Number(n) => match n.as_f64() {
            Some(x) => js::number_to_string(x),
            None => n.to_string(),
        },
        Value::String(s) => s.clone(),
        Value::Array(a) => {
            let mut out = String::new();
            for (i, x) in a.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                if x.is_null() || js::is_undefined(x) {
                    continue;
                }
                out.push_str(&to_js_string(x));
            }
            out
        }
        Value::Object(o) => {
            if o.len() == 1 {
                if o.contains_key("$undefined") {
                    return "undefined".to_string();
                }
                if let Some(Value::String(s)) = o.get("$num") {
                    return match s.as_str() {
                        "-0" => "0".to_string(),
                        other => other.to_string(),
                    };
                }
                if let Some(u) = o.get("$utf16").and_then(marker_units) {
                    return units_to_match_string(&u);
                }
                if let Some(Value::String(s)) = o.get("$bigint") {
                    return s.clone();
                }
                if let Some(Value::String(s)) = o.get("$date") {
                    if s == "Invalid" {
                        return "Invalid Date".to_string();
                    }
                    return s.clone();
                }
                if let Some(Value::Object(r)) = o.get("$regexp") {
                    let source = r.get("source").and_then(Value::as_str).unwrap_or("");
                    let flags = r.get("flags").and_then(Value::as_str).unwrap_or("");
                    return format!("/{source}/{flags}");
                }
                if let Some(a) = o.get("$bytes").and_then(Value::as_array) {
                    return a
                        .iter()
                        .filter_map(Value::as_u64)
                        .map(|n| n.to_string())
                        .collect::<Vec<_>>()
                        .join(",");
                }
                if let Some(a) = o.get("$buffer").and_then(Value::as_array) {
                    let bytes: Vec<u8> = a
                        .iter()
                        .filter_map(|x| x.as_u64())
                        .filter_map(|n| u8::try_from(n).ok())
                        .collect();
                    return String::from_utf8_lossy(&bytes).into_owned();
                }
                if o.contains_key("$map") {
                    return "[object Map]".to_string();
                }
                if o.contains_key("$set") {
                    return "[object Set]".to_string();
                }
            }
            "[object Object]".to_string()
        }
    }
}

fn truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|x| x != 0.0 && !x.is_nan()),
        Value::String(s) => !s.is_empty(),
        Value::Array(_) => true,
        Value::Object(o) => {
            if o.len() == 1 {
                if o.contains_key("$undefined") {
                    return false;
                }
                if let Some(Value::String(s)) = o.get("$num") {
                    return !matches!(s.as_str(), "NaN" | "-0" | "0");
                }
                if let Some(Value::String(s)) = o.get("$bigint") {
                    return s != "0";
                }
                if let Some(u) = o.get("$utf16").and_then(marker_units) {
                    return !u.is_empty();
                }
            }
            true
        }
    }
}

/// Property read of a JS value decoded from its recorded marker form.
fn prop<'a>(v: &'a Value, key: &str) -> Option<&'a Value> {
    match v {
        Value::Object(o) => {
            if o.len() == 1 {
                if let Some(Value::Object(i)) = o.get("$object") {
                    return i.get(key);
                }
                if is_marker(o) {
                    return None;
                }
            }
            o.get(key)
        }
        _ => None,
    }
}

fn is_nullish(v: &Value) -> bool {
    v.is_null() || js::is_undefined(v)
}

fn display_or_null(v: Option<&Value>) -> Value {
    match v {
        Some(x) if !is_nullish(x) => x.clone(),
        _ => Value::Null,
    }
}

fn hay_of(u: &Value) -> String {
    let part = |k: &str| -> String {
        match prop(u, k) {
            Some(v) if !is_nullish(v) => to_js_string(v),
            _ => String::new(),
        }
    };
    format!(
        "{} {} {}",
        part("modId"),
        part("projectSlug"),
        part("title")
    )
    .to_lowercase()
}

fn pkg_tokens(target: &str) -> Vec<String> {
    target
        .to_lowercase()
        .split(['.', '/', '$'])
        .filter(|t| t.chars().count() >= 3)
        .map(str::to_string)
        .collect()
}

fn select_related(
    updates: &[Value],
    recent_mod_ids: &HashSet<String>,
    culprit: Option<&str>,
    target: Option<&str>,
) -> Vec<Value> {
    let mut out = Vec::new();
    for u in updates {
        let hay = hay_of(u);
        let mut matched = false;
        if let Some(c) = culprit
            && hay.contains(c)
        {
            matched = true;
        }
        if !matched && let Some(t) = target {
            matched = pkg_tokens(t)
                .iter()
                .any(|tok| recent_mod_ids.contains(tok) && hay.contains(tok.as_str()));
        }
        if !matched {
            continue;
        }
        let mut m = Map::new();
        m.insert(
            "title".to_string(),
            prop(u, "title").cloned().unwrap_or_else(js::undefined),
        );
        m.insert("modId".to_string(), display_or_null(prop(u, "modId")));
        m.insert(
            "version".to_string(),
            display_or_null(prop(u, "versionNumber")),
        );
        out.push(Value::Object(m));
    }
    out
}

fn is_js_ws(c: char) -> bool {
    matches!(
        c,
        '\u{9}'..='\u{D}'
            | ' '
            | '\u{A0}'
            | '\u{1680}'
            | '\u{2000}'..='\u{200A}'
            | '\u{2028}'
            | '\u{2029}'
            | '\u{202F}'
            | '\u{205F}'
            | '\u{3000}'
            | '\u{FEFF}'
    )
}

fn js_trim(s: &str) -> &str {
    s.trim_matches(is_js_ws)
}

fn excerpt_of(line: &str) -> Value {
    let units = units_of_match_string(js_trim(line));
    let take = units.len().min(260);
    js::utf16_string(&units[..take])
}

fn resolve_java_class_major(major: Option<&str>) -> Option<f64> {
    let num: f64 = major?.parse().ok()?;
    if !num.is_finite() {
        return None;
    }
    if (52.0..=80.0).contains(&num) {
        return Some(num - 44.0);
    }
    None
}

fn push_finding(
    findings: &mut Vec<Value>,
    seen: &mut HashSet<String>,
    detail_key: &str,
    mut finding: Value,
) {
    let key = {
        let get = |k: &str| {
            finding
                .get(k)
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string()
        };
        format!(
            "{}|{}|{}|{}|{}",
            get("kind"),
            get("culpritModId"),
            get("mixinConfig"),
            get("targetClass"),
            detail_key
        )
    };
    if !seen.insert(key) {
        return;
    }
    if let Some(o) = finding.as_object_mut() {
        o.shift_remove("detailKey");
    }
    findings.push(finding);
}

fn parse_suspected_mods(lines: &[String], re: &Regex, re_none: &Regex) -> Vec<Value> {
    let mut out: Vec<Value> = Vec::new();
    let mut seen: HashSet<String> = HashSet::new();
    for line in lines {
        let Some(caps) = re.captures(line) else {
            continue;
        };
        let Some(m) = caps.get(1) else { continue };
        let body = js_trim(m.as_str());
        if body.is_empty() || re_none.is_match(body) {
            continue;
        }
        for part in body.split(',') {
            let cleaned = js_trim(part);
            if cleaned.is_empty() {
                continue;
            }
            if seen.insert(cleaned.to_string()) {
                out.push(js::utf16_string(&units_of_match_string(cleaned)));
            }
        }
    }
    out
}

/// Port of analyzeCrashText (lib/crash-diagnose.js:93).
pub fn analyze_crash_text(
    file_label: serde_json::Value,
    text: serde_json::Value,
    start_line: Option<f64>,
    recent_updates: serde_json::Value,
) -> Result<serde_json::Value, String> {
    let start_line = start_line.unwrap_or(1.0);

    let updates: Vec<Value> = match recent_updates {
        v if js::is_undefined(&v) => Vec::new(),
        Value::Null => {
            return Err(
                "TypeError: Cannot read properties of null (reading 'flatMap')".to_string(),
            );
        }
        Value::Array(a) => a,
        _ => return Err("TypeError: recentUpdates.flatMap is not a function".to_string()),
    };
    let mut recent_mod_ids: HashSet<String> = HashSet::new();
    for u in &updates {
        for key in ["modId", "projectSlug", "title"] {
            if let Some(v) = prop(u, key)
                && truthy(v)
            {
                recent_mod_ids.insert(to_js_string(v).to_lowercase());
            }
        }
    }

    let text_value = match &text {
        Value::Null => String::new(),
        v if js::is_undefined(v) => String::new(),
        v => to_js_string(v),
    };
    let parts: Vec<&str> = text_value.split('\n').collect();
    let lines: Vec<String> = parts
        .iter()
        .enumerate()
        .map(|(i, s)| {
            let s = if i + 1 < parts.len() {
                s.strip_suffix('\r').unwrap_or(s)
            } else {
                s
            };
            s.to_string()
        })
        .collect();

    let re_mixin_kw = rx(
        "MixinApplyError|InvalidInjectionException|MixinTransformerError|Critical injection failure",
    )?;
    let re_mixin_from = rx(r"(?i)from mod@WS@+([a-z0-9_.-]+)")?;
    let re_mixin_json1 = rx(r"(?i)([a-z0-9_.-]*mixins?[a-z0-9_.-]*\.json)")?;
    let re_mixin_json2 = rx(r"(?i)([a-z0-9_.-]+\.mixins\.json)")?;
    let re_target1 = rx(r"target(?:ing)?@WS@+(?:class@WS@+)?([a-zA-Z0-9_./$]+)")?;
    let re_target2 = rx(r"on@WS@+([a-z0-9_]+(?:\.[a-z0-9_]+){2,}\.[A-Z][a-zA-Z0-9_$]*)")?;
    let re_strip_prefix = rx(r"(?i)^mixins?\.")?;
    let re_strip_mixin = rx(r"(?i)\.mixins?\.json$")?;
    let re_strip_json = rx(r"(?i)\.json$")?;
    let re_java_kw = rx(r"(?-u:\b)UnsupportedClassVersionError(?-u:\b)")?;
    let re_class_version = rx(r"(?i)class file version@WS@+([0-9]+)(?:\.[0-9]+)?")?;
    let re_recognizes = rx(r"(?i)recognizes class file versions up to@WS@+([0-9]+)(?:\.[0-9]+)?")?;
    let re_oom_kw = rx(r"(?-u:\b)OutOfMemoryError(?-u:\b)")?;
    let re_meta = rx(r"(?i)Metaspace")?;
    let re_direct = rx(r"(?i)Direct buffer memory")?;
    let re_sodium = rx(
        r"(?i)(?:Error loading class|ClassNotFoundException|NoClassDefFoundError)[^\n\r\u{2028}\u{2029}]*(?:net[/.]caffeinemc[/.]mods[/.]sodium|me[/.]jellysquid[/.]mods[/.]sodium)",
    )?;
    let re_missing_kw = rx(
        r"(?i)(?:(?-u:\b)(?:MissingModsException|ModResolutionException)(?-u:\b)|Mod resolution failed|Missing or unsupported mandatory dependencies)",
    )?;
    let re_dep1 = rx(r#"(?i)Mod ID:@WS@*['"\x60]?([a-z0-9_-]{2,40})['"\x60]?"#)?;
    let re_dep2 = rx(
        r#"(?i)(?:Requires|needs?)@WS@+(?:version@WS@+@NWS@+@WS@+of@WS@+)?(?:mod@WS@+)?['"\x60]?([a-z0-9_-]{2,40})['"\x60]?"#,
    )?;
    let re_dep3 = rx(r#"(?i)missing@WS@+mod@WS@+['"\x60]?([a-z0-9_-]{2,40})['"\x60]?"#)?;
    let re_dup_kw = rx(
        r"(?i)(?:(?-u:\b)DuplicateModsFoundException(?-u:\b)|Duplicate mod IDs?|Found duplicate mod)",
    )?;
    let re_dup_match = rx(r#"(?i)(?:mod@WS@+id|duplicate mod)[:@WSC@'"]+([a-z0-9_-]{2,40})"#)?;
    let re_gpu = rx(
        r"(?i)GLFW error|Pixel format not accelerated|WGL:@WS@*The driver does not appear to support OpenGL|(?:nvoglv64|atio6axx|ig9icd64|igxeicd64|amdocl64)\.(?:dll|so)",
    )?;
    let re_abi_kw = rx(
        r"(?-u:\b)(?:NoSuchMethodError|NoSuchFieldError|IncompatibleClassChangeError|AbstractMethodError)(?-u:\b)",
    )?;
    let re_frame = rx(r"at@WS@+([a-z0-9_]+(?:\.[a-z0-9_]+)+\.[A-Z][a-zA-Z0-9_$]*)\.")?;
    let re_suspected = rx(r"(?i)Suspected Mods?:@WS@*([^\n\r\u{2028}\u{2029}]+)$")?;
    let re_none = rx(r"(?i)^none$")?;

    let mut findings: Vec<Value> = Vec::new();
    let mut seen_keys: HashSet<String> = HashSet::new();
    let mut idx = 0usize;
    while idx < lines.len() {
        let line = &lines[idx];
        let line_number = start_line + idx as f64;

        // 1. High-confidence MixinApplyError / InvalidInjectionException / MixinTransformerError
        if re_mixin_kw.is_match(line) {
            let window = lines[idx..(idx + 4).min(lines.len())].join(" ");
            let from_mod = re_mixin_from
                .captures(&window)
                .and_then(|c| c.get(1))
                .map(|m| m.as_str().to_string());
            let mixin_config = re_mixin_json1
                .captures(&window)
                .or_else(|| re_mixin_json2.captures(&window))
                .and_then(|c| c.get(1))
                .map(|m| m.as_str().to_string());
            let target_class = re_target1
                .captures(&window)
                .or_else(|| re_target2.captures(&window))
                .and_then(|c| c.get(1))
                .map(|m| m.as_str().to_string());
            let culprit_mod_id = match from_mod.as_deref() {
                Some(s) => Some(s.to_lowercase()),
                None => match mixin_config.as_deref() {
                    Some(cfg) => {
                        let a = re_strip_prefix.replace(cfg, "");
                        let b = re_strip_mixin.replace(&a, "");
                        let c = re_strip_json.replace(&b, "");
                        if c.is_empty() {
                            None
                        } else {
                            Some(c.to_lowercase())
                        }
                    }
                    None => None,
                },
            };
            let confidence = if from_mod.is_some() || mixin_config.is_some() {
                "high"
            } else {
                "medium"
            };
            let related = select_related(
                &updates,
                &recent_mod_ids,
                culprit_mod_id.as_deref(),
                target_class.as_deref(),
            );
            let (zh, en) = match &culprit_mod_id {
                Some(c) => (
                    format!("检测到模组 {c} 的 Mixin 注入冲突，建议先在智能改造中临时禁用该模组，或回滚到更新前快照。"),
                    format!("Mixin injection conflict involving mod \"{c}\". Temporarily disable it or roll back to the pre-update snapshot."),
                ),
                None => (
                    "检测到 Mixin 注入冲突，建议排查最近更新的模组或回滚到更新前快照。".to_string(),
                    "Mixin injection conflict detected. Check recently updated mods or roll back to the pre-update snapshot.".to_string(),
                ),
            };
            let finding = json!({
                "confidence": confidence,
                "kind": "mixin-conflict",
                "culpritModId": culprit_mod_id,
                "mixinConfig": mixin_config,
                "targetClass": target_class,
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": related,
                "fixIntent": if culprit_mod_id.is_some() { "disable-mod" } else { "rollback" },
                "remediationZh": zh,
                "remediationEn": en,
            });
            push_finding(&mut findings, &mut seen_keys, "", finding);
            idx += 1;
            continue;
        }

        // 2. High-confidence Java Version Mismatch (UnsupportedClassVersionError)
        if re_java_kw.is_match(line) {
            let window = lines[idx..(idx + 3).min(lines.len())].join(" ");
            let major = re_class_version
                .captures(&window)
                .and_then(|c| c.get(1))
                .map(|m| m.as_str());
            let runtime = re_recognizes
                .captures(&window)
                .and_then(|c| c.get(1))
                .map(|m| m.as_str());
            let required = resolve_java_class_major(major);
            let current = resolve_java_class_major(runtime);
            let detail_key = format!(
                "{}-{}",
                required.map(js::number_to_string).unwrap_or_default(),
                current.map(js::number_to_string).unwrap_or_default()
            );
            let (zh, en) = match required {
                Some(req) => {
                    let r = js::number_to_string(req);
                    let zh_suffix = match current {
                        Some(cur) => format!("（当前运行环境为 Java {}）", js::number_to_string(cur)),
                        None => String::new(),
                    };
                    let en_suffix = match current {
                        Some(cur) => format!(" (current runtime is Java {})", js::number_to_string(cur)),
                        None => String::new(),
                    };
                    (
                        format!("当前实例需要 Java {r}{zh_suffix}，请在启动器版本设置中切换至 Java {r}。"),
                        format!("This instance requires Java {r}{en_suffix}. Switch the Java runtime in your launcher settings."),
                    )
                }
                None => (
                    "Java 运行时版本过低，与模组或 Minecraft 版本不匹配，请在启动器中切换到 Java 17 或 Java 21。".to_string(),
                    "Java runtime version is too old for the installed mods or Minecraft version. Switch to Java 17 or Java 21 in launcher settings.".to_string(),
                ),
            };
            let finding = json!({
                "confidence": "high",
                "kind": "java-version-mismatch",
                "culpritModId": null,
                "mixinConfig": null,
                "targetClass": null,
                "detailKey": detail_key,
                "requiredJava": required.map(js::number).unwrap_or(Value::Null),
                "currentJava": current.map(js::number).unwrap_or(Value::Null),
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": [],
                "fixIntent": "check-java",
                "remediationZh": zh,
                "remediationEn": en,
            });
            push_finding(&mut findings, &mut seen_keys, &detail_key, finding);
            idx += 1;
            continue;
        }

        // 3. High-confidence OutOfMemoryError
        if re_oom_kw.is_match(line) {
            let subkind = if re_meta.is_match(line) {
                "metaspace"
            } else if re_direct.is_match(line) {
                "direct-memory"
            } else {
                "heap"
            };
            let (zh, en) = if subkind == "metaspace" {
                (
                    "JVM Metaspace 溢出，建议在启动器中移除过小的 MaxMetaspaceSize 限制并适当提高分配内存。".to_string(),
                    "JVM Metaspace exhausted. Remove restrictive MaxMetaspaceSize flags and increase allocated memory.".to_string(),
                )
            } else {
                (
                    "游戏内存不足（OutOfMemoryError），建议在启动器中适当提高最大内存分配（推荐 4–8 GB），并降低视距或启用 FerriteCore 优化。".to_string(),
                    "Minecraft ran out of memory (OutOfMemoryError). Increase max RAM allocation (4–8 GB recommended) and consider installing FerriteCore or lowering render distance.".to_string(),
                )
            };
            let finding = json!({
                "confidence": "high",
                "kind": "out-of-memory",
                "culpritModId": null,
                "mixinConfig": null,
                "targetClass": null,
                "detailKey": subkind,
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": [],
                "fixIntent": "tune-memory",
                "remediationZh": zh,
                "remediationEn": en,
            });
            push_finding(&mut findings, &mut seen_keys, subkind, finding);
            idx += 1;
            continue;
        }

        // 3b. High-confidence missing Sodium/Embeddium rendering engine class
        if re_sodium.is_match(line) {
            let finding = json!({
                "confidence": "high",
                "kind": "missing-dependency-crash",
                "culpritModId": "embeddium",
                "mixinConfig": null,
                "targetClass": "net.caffeinemc.mods.sodium.api.memory.MemoryIntrinsics",
                "detailKey": "missing-sodium-embeddium",
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": [],
                "fixIntent": "fix-missing-deps",
                "remediationZh": "检测到缺少 Sodium / Embeddium 渲染引擎核心类（常见于 Forge 1.20.1 安装了 Oculus 光影模组但未安装 Embeddium；注意：启动器日志可能会误报为 REI，真正原因是缺少 Embeddium）。请在智能工坊一键“修复缺失前置依赖”安装 Embeddium。",
                "remediationEn": "Missing Sodium/Embeddium rendering engine classes (typically caused by Oculus installed on Forge without Embeddium; launchers may falsely blame REI). Install Embeddium or run \"Fix missing dependencies\" in Smart Studio.",
            });
            push_finding(
                &mut findings,
                &mut seen_keys,
                "missing-sodium-embeddium",
                finding,
            );
            idx += 1;
            continue;
        }

        // 4. High-confidence Missing Dependency Crash
        if re_missing_kw.is_match(line) {
            let window = lines[idx..(idx + 8).min(lines.len())].join(" ");
            let missing_id = re_dep1
                .captures(&window)
                .or_else(|| re_dep2.captures(&window))
                .or_else(|| re_dep3.captures(&window))
                .and_then(|c| c.get(1))
                .map(|m| m.as_str().to_lowercase());
            let ignored = [
                "any",
                "or",
                "and",
                "of",
                "version",
                "that",
                "which",
                "mod",
                "mods",
                "the",
                "for",
                "missing",
                "mandatory",
                "dependencies",
            ];
            let culprit_mod_id = match missing_id {
                Some(id) if !ignored.contains(&id.as_str()) => Some(id),
                _ => None,
            };
            let detail_key = culprit_mod_id
                .clone()
                .unwrap_or_else(|| "generic".to_string());
            let (zh, en) = match &culprit_mod_id {
                Some(c) => (
                    format!("缺少必需前置模组或版本不符（疑似 {c}），可在智能改造中一键执行“修复缺失前置依赖”。"),
                    format!("Missing or incompatible required dependency (suspected: {c}). Run \"Fix missing dependencies\" in Smart Studio."),
                ),
                None => (
                    "存在缺失或版本不兼容的前置依赖，可在智能改造中一键执行“修复缺失前置依赖”。".to_string(),
                    "Missing or incompatible required mod dependencies detected. Run \"Fix missing dependencies\" in Smart Studio.".to_string(),
                ),
            };
            let finding = json!({
                "confidence": "high",
                "kind": "missing-dependency-crash",
                "culpritModId": culprit_mod_id,
                "mixinConfig": null,
                "targetClass": null,
                "detailKey": detail_key,
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": [],
                "fixIntent": "fix-missing-deps",
                "remediationZh": zh,
                "remediationEn": en,
            });
            push_finding(&mut findings, &mut seen_keys, &detail_key, finding);
            idx += 1;
            continue;
        }

        // 5. High-confidence Duplicate Mod Crash
        if re_dup_kw.is_match(line) {
            let window = lines[idx..(idx + 4).min(lines.len())].join(" ");
            let culprit_mod_id = re_dup_match
                .captures(&window)
                .and_then(|c| c.get(1))
                .map(|m| m.as_str().to_lowercase());
            let detail_key = culprit_mod_id
                .clone()
                .unwrap_or_else(|| "generic".to_string());
            let (zh, en) = match &culprit_mod_id {
                Some(c) => (
                    format!("检测到重复安装的模组（{c}），请在实例体检中清理重复 JAR 文件并仅保留最新版本。"),
                    format!("Duplicate mod \"{c}\" detected. Remove the older duplicate JAR file from the mods folder."),
                ),
                None => (
                    "检测到重复的 modId，请检查 mods 目录并删除旧版本的重复 JAR 文件。".to_string(),
                    "Duplicate mod IDs detected. Remove older duplicate JAR files from the mods folder.".to_string(),
                ),
            };
            let finding = json!({
                "confidence": "high",
                "kind": "duplicate-mod-crash",
                "culpritModId": culprit_mod_id,
                "mixinConfig": null,
                "targetClass": null,
                "detailKey": detail_key,
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": [],
                "fixIntent": "dedupe-mods",
                "remediationZh": zh,
                "remediationEn": en,
            });
            push_finding(&mut findings, &mut seen_keys, &detail_key, finding);
            idx += 1;
            continue;
        }

        // 6. High-confidence GPU / OpenGL / Native Driver Crash
        if re_gpu.is_match(line) {
            let finding = json!({
                "confidence": "high",
                "kind": "gpu-opengl-crash",
                "culpritModId": null,
                "mixinConfig": null,
                "targetClass": null,
                "detailKey": "gpu-opengl",
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": [],
                "fixIntent": "tune-gpu",
                "remediationZh": "检测到显卡驱动或 OpenGL 上下文崩溃，建议更新独显驱动、确认游戏运行在独立显卡上，并暂时关闭高负载光影包重试。",
                "remediationEn": "GPU driver or OpenGL context crash detected. Update your graphics driver, ensure Minecraft uses the dedicated GPU, and test with shaders disabled.",
            });
            push_finding(&mut findings, &mut seen_keys, "gpu-opengl", finding);
            idx += 1;
            continue;
        }

        // 7. Medium-confidence binary/ABI mismatch
        if re_abi_kw.is_match(line) {
            let stack_start = idx + 1;
            let stack_end = (idx + 8).min(lines.len());
            let stack_window = if stack_start < stack_end {
                lines[stack_start..stack_end].join("\n")
            } else {
                String::new()
            };
            let target_class = re_frame
                .captures(&stack_window)
                .and_then(|c| c.get(1))
                .map(|m| m.as_str().to_string());
            let related = if target_class.is_some() {
                select_related(&updates, &recent_mod_ids, None, target_class.as_deref())
            } else {
                Vec::new()
            };
            let finding = json!({
                "confidence": "medium",
                "kind": "abi-mismatch",
                "culpritModId": null,
                "mixinConfig": null,
                "targetClass": target_class,
                "file": file_label,
                "line": js::number(line_number),
                "excerpt": excerpt_of(line),
                "relatedUpdates": related,
                "fixIntent": "rollback",
                "remediationZh": "检测到模组接口版本不匹配（ABI 变更），通常由主模组与其附属/前置版本不同步引起，建议更新对应附属模组或回滚快照。",
                "remediationEn": "Binary/ABI version mismatch detected, usually caused by a mod and its addon or library being out of sync. Update the mismatched addon or roll back the snapshot.",
            });
            push_finding(&mut findings, &mut seen_keys, "", finding);
        }

        idx += 1;
    }

    let suspected = parse_suspected_mods(&lines, &re_suspected, &re_none);
    let mut out = Map::new();
    out.insert("findings".to_string(), Value::Array(findings));
    out.insert("suspectedMods".to_string(), Value::Array(suspected));
    Ok(Value::Object(out))
}
