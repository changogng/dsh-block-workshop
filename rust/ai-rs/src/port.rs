//! The Rust port of lib/ai.js.
//!
//! Pure helpers only: the DSH service bridges (createHostAi, createHostWeb) stay in JS.
//! Inputs and outputs are serde_json values as the generated bridge encodes them: JS strings
//! that are not well-formed UTF-16 arrive as `$utf16` markers, and plain objects that look like a
//! marker arrive wrapped in `$object`. The port mirrors those wire conventions.

#![forbid(unsafe_code)]

use serde_json::{Map, Value};
use std::collections::HashSet;

const MARKER_KEYS: [&str; 11] = [
    "$undefined",
    "$utf16",
    "$num",
    "$bigint",
    "$date",
    "$regexp",
    "$bytes",
    "$buffer",
    "$map",
    "$set",
    "$object",
];

fn single(v: &Value) -> Option<(&String, &Value)> {
    if let Value::Object(o) = v
        && o.len() == 1
    {
        return o.iter().next();
    }
    None
}

fn marker_key(v: &Value) -> Option<&str> {
    let (k, _) = single(v)?;
    if MARKER_KEYS.contains(&k.as_str()) {
        Some(k.as_str())
    } else {
        None
    }
}

fn is_undefined(v: &Value) -> bool {
    matches!(single(v), Some((k, Value::Bool(true))) if k == "$undefined")
}

fn js_string_units(v: &Value) -> Option<Vec<u16>> {
    match v {
        Value::String(s) => Some(s.encode_utf16().collect()),
        Value::Object(_) if marker_key(v) == Some("$utf16") => {
            let (_, list) = single(v)?;
            let items = list.as_array()?;
            let mut out = Vec::with_capacity(items.len());
            for item in items {
                out.push(u16::try_from(item.as_u64()?).ok()?);
            }
            Some(out)
        }
        _ => None,
    }
}

fn number_from_marker(v: &Value) -> Option<f64> {
    let text = single(v)?.1.as_str()?;
    let value = match text {
        "NaN" => f64::NAN,
        "-0" => -0.0,
        _ if text == crate::js::number_to_string(f64::INFINITY) => f64::INFINITY,
        _ if text == crate::js::number_to_string(f64::NEG_INFINITY) => f64::NEG_INFINITY,
        _ => return None,
    };
    Some(value)
}

fn js_number_of(v: &Value) -> Option<f64> {
    match v {
        Value::Number(n) => n.as_f64(),
        Value::Object(_) if marker_key(v) == Some("$num") => number_from_marker(v),
        _ => None,
    }
}

fn is_truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|x| x != 0.0 && !x.is_nan()),
        Value::String(s) => !s.is_empty(),
        Value::Array(_) => true,
        Value::Object(_) => match marker_key(v) {
            Some("$undefined") => false,
            Some("$num") => js_number_of(v).is_some_and(|x| x != 0.0 && !x.is_nan()),
            Some("$utf16") => js_string_units(v).is_some_and(|u| !u.is_empty()),
            Some("$bigint") => single(v)
                .and_then(|(_, x)| x.as_str())
                .is_some_and(|s| s != "0" && s != "-0"),
            _ => true,
        },
    }
}

fn units_of_str(s: &str) -> Vec<u16> {
    s.encode_utf16().collect()
}

fn object_tag() -> Vec<u16> {
    let mut out = units_of_str("[object");
    out.push(0x20);
    out.extend(units_of_str("Object]"));
    out
}

fn js_to_string_units(v: &Value) -> Vec<u16> {
    match v {
        Value::Null => units_of_str("null"),
        Value::Bool(b) => units_of_str(if *b { "true" } else { "false" }),
        Value::Number(n) => {
            units_of_str(&crate::js::number_to_string(n.as_f64().unwrap_or(f64::NAN)))
        }
        Value::String(s) => s.encode_utf16().collect(),
        Value::Array(items) => {
            let mut out = Vec::new();
            for (i, item) in items.iter().enumerate() {
                if i > 0 {
                    out.push(0x2C);
                }
                if !(item.is_null() || is_undefined(item)) {
                    out.extend(js_to_string_units(item));
                }
            }
            out
        }
        Value::Object(_) => match marker_key(v) {
            Some("$undefined") => units_of_str("undefined"),
            Some("$num") => units_of_str(&crate::js::number_to_string(
                js_number_of(v).unwrap_or(f64::NAN),
            )),
            Some("$utf16") => js_string_units(v).unwrap_or_default(),
            Some("$bigint") => single(v)
                .and_then(|(_, x)| x.as_str())
                .map_or_else(object_tag, units_of_str),
            Some("$regexp") => {
                let mut out = vec![0x2F];
                if let Some((_, x)) = single(v)
                    && let Some(re) = x.as_object()
                {
                    if let Some(src) = re.get("source").and_then(Value::as_str) {
                        out.extend(src.encode_utf16());
                    }
                    out.push(0x2F);
                    if let Some(flags) = re.get("flags").and_then(Value::as_str) {
                        out.extend(flags.encode_utf16());
                    }
                }
                out
            }
            Some("$map") => units_of_str("[object Map]"),
            Some("$set") => units_of_str("[object Set]"),
            Some("$bytes") | Some("$buffer") => {
                let mut out = Vec::new();
                if let Some((_, x)) = single(v)
                    && let Some(items) = x.as_array()
                {
                    for (i, item) in items.iter().enumerate() {
                        if i > 0 {
                            out.push(0x2C);
                        }
                        if let Some(n) = item.as_u64() {
                            out.extend(n.to_string().encode_utf16());
                        }
                    }
                }
                out
            }
            _ => object_tag(),
        },
    }
}

fn is_js_ws(c: u16) -> bool {
    matches!(
        c,
        0x0009 | 0x000A | 0x000B | 0x000C | 0x000D | 0x0020 | 0x00A0 | 0x1680 | 0x2000
            ..=0x200A | 0x2028 | 0x2029 | 0x202F | 0x205F | 0x3000 | 0xFEFF
    )
}

fn trim_units(units: &[u16]) -> &[u16] {
    let mut start = 0;
    let mut end = units.len();
    while start < end && is_js_ws(units[start]) {
        start += 1;
    }
    while end > start && is_js_ws(units[end - 1]) {
        end -= 1;
    }
    &units[start..end]
}

fn collapse_ws(units: &[u16]) -> Vec<u16> {
    let mut out = Vec::with_capacity(units.len());
    let mut in_ws = false;
    for &u in units {
        if is_js_ws(u) {
            if !in_ws {
                out.push(0x20);
                in_ws = true;
            }
        } else {
            out.push(u);
            in_ws = false;
        }
    }
    out
}

fn is_lead(c: u16) -> bool {
    ((0xD8u16 << 8)..=((0xD8u16 << 8) | 0x3FF)).contains(&c)
}

fn is_trail(c: u16) -> bool {
    ((0xDCu16 << 8)..=((0xDCu16 << 8) | 0x3FF)).contains(&c)
}

fn contains_cjk_units(units: &[u16]) -> bool {
    let mut i = 0;
    while i < units.len() {
        let c = units[i];
        if is_lead(c) && i + 1 < units.len() && is_trail(units[i + 1]) {
            i += 2;
            continue;
        }
        if (0x3400..=0x9FFF).contains(&c) || (0xF900..=0xFAFF).contains(&c) {
            return true;
        }
        i += 1;
    }
    false
}

fn js_string_to_number(s: &str) -> f64 {
    let t = s.trim_matches(|c: char| u32::from(c) <= 0xFFFF && is_js_ws(c as u16));
    if t.is_empty() {
        return 0.0;
    }
    let positive = crate::js::number_to_string(f64::INFINITY);
    if t == positive || t.strip_prefix('+') == Some(positive.as_str()) {
        return f64::INFINITY;
    }
    if t == crate::js::number_to_string(f64::NEG_INFINITY) {
        return f64::NEG_INFINITY;
    }
    for (prefix, radix) in [
        ("0x", 16u32),
        ("0X", 16),
        ("0o", 8),
        ("0O", 8),
        ("0b", 2),
        ("0B", 2),
    ] {
        if let Some(rest) = t.strip_prefix(prefix) {
            if rest.is_empty() {
                return f64::NAN;
            }
            let mut value = 0.0f64;
            for ch in rest.chars() {
                let Some(d) = ch.to_digit(radix) else {
                    return f64::NAN;
                };
                value = value * f64::from(radix) + f64::from(d);
            }
            return value;
        }
    }
    let chars: Vec<char> = t.chars().collect();
    let mut i = 0;
    if matches!(chars.first(), Some('+') | Some('-')) {
        i += 1;
    }
    let mut digits_before = 0;
    while i < chars.len() && chars[i].is_ascii_digit() {
        i += 1;
        digits_before += 1;
    }
    let mut digits_after = 0;
    if i < chars.len() && chars[i] == '.' {
        i += 1;
        while i < chars.len() && chars[i].is_ascii_digit() {
            i += 1;
            digits_after += 1;
        }
    }
    if digits_before == 0 && digits_after == 0 {
        return f64::NAN;
    }
    if i < chars.len() && (chars[i] == 'e' || chars[i] == 'E') {
        i += 1;
        if i < chars.len() && (chars[i] == '+' || chars[i] == '-') {
            i += 1;
        }
        let mut exp_digits = 0;
        while i < chars.len() && chars[i].is_ascii_digit() {
            i += 1;
            exp_digits += 1;
        }
        if exp_digits == 0 {
            return f64::NAN;
        }
    }
    if i != chars.len() {
        return f64::NAN;
    }
    let src = t.strip_prefix('+').unwrap_or(t);
    src.parse::<f64>().unwrap_or(f64::NAN)
}

fn js_to_number(v: &Value) -> f64 {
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
        Value::Object(_) => match marker_key(v) {
            Some("$undefined") => f64::NAN,
            Some("$num") => js_number_of(v).unwrap_or(f64::NAN),
            Some("$utf16") => js_string_to_number(&String::from_utf16_lossy(
                &js_string_units(v).unwrap_or_default(),
            )),
            _ => js_string_to_number(&String::from_utf16_lossy(&js_to_string_units(v))),
        },
        Value::Array(_) => js_string_to_number(&String::from_utf16_lossy(&js_to_string_units(v))),
    }
}

const GLOSSARY: &[(&[&str], &[&str], bool)] = &[
    (
        &["优化", "流畅", "帧数", "性能", "卡顿", "提速"],
        &["optimization", "performance"],
        false,
    ),
    (&["光影", "着色", "画质", "光照"], &["shaders"], false),
    (
        &["材质", "纹理", "资源包", "像素"],
        &["resource pack"],
        false,
    ),
    (
        &["地形", "群系", "生物群系", "世界生成", "地图", "冒险"],
        &["world generation", "adventure"],
        false,
    ),
    (&["界面", "菜单", "按钮", "ui"], &["ui"], true),
    (&["建筑", "建造"], &["building"], false),
    (
        &["科技", "机械", "工业", "自动化"],
        &["technology", "automation"],
        false,
    ),
    (&["魔法", "法术"], &["magic"], false),
    (&["农业", "种田", "农场", "食物"], &["farming"], false),
    (&["战斗", "武器", "pvp", "怪物"], &["combat"], true),
    (&["整合包", "模组包"], &["optimized modpack"], false),
    (&["小地图", "地图界面"], &["minimap"], false),
    (&["家具", "装饰"], &["decoration"], false),
    (&["存储", "仓库", "箱子"], &["storage"], false),
    (&["音效", "声音", "音乐"], &["audio"], false),
    (&["任务", "进度"], &["quests"], false),
    (&["附属", "联动", "扩展"], &["addon"], false),
    (&["实用", "辅助", "工具"], &["utility"], false),
    (&["简易", "简单", "轻量"], &["lightweight"], false),
];

fn trim_slice_400(units: &[u16]) -> &[u16] {
    let trimmed = trim_units(units);
    &trimmed[..trimmed.len().min(400)]
}

/// Port of containsCjk (lib/ai.js:5).
pub fn contains_cjk(text: Value) -> Result<Value, String> {
    let units = if text.is_null() || is_undefined(&text) {
        Vec::new()
    } else {
        js_to_string_units(&text)
    };
    Ok(Value::Bool(contains_cjk_units(&units)))
}

/// Port of estimateTextTokens (lib/ai.js:260).
pub fn estimate_text_tokens(text: Value) -> Result<Value, String> {
    let units = if text.is_null() || is_undefined(&text) {
        Vec::new()
    } else {
        js_to_string_units(&text)
    };
    Ok(crate::js::number(text_tokens_units(&units)))
}

fn text_tokens_units(units: &[u16]) -> f64 {
    if units.is_empty() {
        return 0.0;
    }
    let mut cjk = 0.0f64;
    let mut other = 0.0f64;
    let mut i = 0;
    while i < units.len() {
        let c = units[i];
        let cp: u32 = if is_lead(c) && i + 1 < units.len() && is_trail(units[i + 1]) {
            let hi = u32::from(0xD8u16 << 8);
            let lo = u32::from(0xDCu16 << 8);
            let v = 0x10000 + ((u32::from(c) - hi) << 10) + (u32::from(units[i + 1]) - lo);
            i += 2;
            v
        } else {
            i += 1;
            u32::from(c)
        };
        if (0x3400..=0x9FFF).contains(&cp)
            || (0xF900..=0xFAFF).contains(&cp)
            || (0x3000..=0x303F).contains(&cp)
        {
            cjk += 1.0;
        } else {
            other += 1.0;
        }
    }
    (cjk / 1.5 + other / 4.0).ceil().max(1.0)
}

/// Port of heuristicSearchPlan (lib/ai.js:81).
pub fn heuristic_search_plan(_kind: Value, query: Value) -> Result<Value, String> {
    let units = if query.is_null() || is_undefined(&query) {
        Vec::new()
    } else {
        js_to_string_units(&query)
    };
    let original_units = trim_slice_400(&units);
    let hay = String::from_utf16_lossy(original_units);
    let hay_ci = hay.to_ascii_lowercase();
    let mut terms: Vec<&str> = Vec::new();
    for (alts, words, case_insensitive) in GLOSSARY {
        let hit = if *case_insensitive {
            alts.iter().any(|a| hay_ci.contains(a))
        } else {
            alts.iter().any(|a| hay.contains(a))
        };
        if hit {
            for word in words.iter() {
                if !terms.contains(word) {
                    terms.push(word);
                }
            }
        }
    }
    let mut keywords: Vec<Value> = Vec::new();
    if !terms.is_empty() {
        keywords.push(Value::String(
            terms.iter().take(2).cloned().collect::<Vec<_>>().join(" "),
        ));
        if terms.len() > 2 {
            keywords.push(Value::String(terms[2].to_string()));
        }
        if !keywords.iter().any(|k| k.as_str() == Some(terms[0])) {
            keywords.push(Value::String(terms[0].to_string()));
        }
    } else if !original_units.is_empty() {
        keywords.push(crate::js::utf16_string(original_units));
    }
    let summary_zh = if !terms.is_empty() {
        format!("按中文关键词理解：{}", terms.join("、"))
    } else if !original_units.is_empty() {
        "直接使用原始关键词搜索。".to_string()
    } else {
        "浏览当前实例适配的热门内容。".to_string()
    };
    let summary_en = if !terms.is_empty() {
        format!("Chinese request expanded to: {}", terms.join(", "))
    } else if !original_units.is_empty() {
        "Searching with the original keywords.".to_string()
    } else {
        "Browsing popular content for this instance.".to_string()
    };
    let mut out = Map::new();
    out.insert("keywords".into(), Value::Array(keywords));
    out.insert("summaryZh".into(), Value::String(summary_zh));
    out.insert("summaryEn".into(), Value::String(summary_en));
    out.insert(
        "aiMode".into(),
        Value::String(if terms.is_empty() { "off" } else { "heuristic" }.to_string()),
    );
    Ok(Value::Object(out))
}

fn prop<'a>(v: &'a Value, name: &str) -> Option<&'a Value> {
    if let Value::Object(o) = v {
        return o.get(name);
    }
    None
}

fn prop_defined<'a>(v: &'a Value, name: &str) -> Option<&'a Value> {
    match prop(v, name) {
        Some(x) if is_undefined(x) => None,
        x => x,
    }
}

fn is_js_object(v: &Value) -> bool {
    match v {
        Value::Array(_) => true,
        Value::Object(_) => !matches!(
            marker_key(v),
            Some("$undefined" | "$num" | "$utf16" | "$bigint")
        ),
        _ => false,
    }
}

fn summary_from(v: &Value, name: &str) -> Value {
    match prop(v, name).and_then(js_string_units) {
        Some(mut units) => {
            units.truncate(300);
            crate::js::utf16_string(&units)
        }
        None => Value::String(String::new()),
    }
}

/// Port of normalizeSearchPlan (lib/ai.js:110).
pub fn normalize_search_plan(value: Value, query: Value) -> Result<Value, String> {
    if !is_truthy(&value) || !is_js_object(&value) {
        return Ok(Value::Null);
    }
    let query_units = if query.is_null() || is_undefined(&query) {
        Vec::new()
    } else {
        js_to_string_units(&query)
    };
    let original_units = trim_slice_400(&query_units);
    let mut seen: HashSet<String> = HashSet::new();
    let mut keywords: Vec<Value> = Vec::new();
    if let Some(Value::Array(items)) = prop(&value, "keywords") {
        for item in items {
            let Some(raw) = js_string_units(item) else {
                continue;
            };
            let collapsed = collapse_ws(trim_units(&raw));
            let keyword: &[u16] = if collapsed.len() > 100 {
                &collapsed[..100]
            } else {
                &collapsed
            };
            if keyword.is_empty() || contains_cjk_units(keyword) {
                continue;
            }
            let lower = String::from_utf16_lossy(keyword).to_lowercase();
            if seen.contains(&lower) {
                continue;
            }
            seen.insert(lower);
            keywords.push(crate::js::utf16_string(keyword));
            if keywords.len() >= 3 {
                break;
            }
        }
    }
    if keywords.is_empty() && !original_units.is_empty() && !contains_cjk_units(original_units) {
        keywords.push(crate::js::utf16_string(original_units));
    }
    if keywords.is_empty() {
        return Ok(Value::Null);
    }
    let mut out = Map::new();
    out.insert("keywords".into(), Value::Array(keywords));
    out.insert("summaryZh".into(), summary_from(&value, "summary_zh"));
    out.insert("summaryEn".into(), summary_from(&value, "summary_en"));
    out.insert("aiMode".into(), Value::String("llm".to_string()));
    Ok(Value::Object(out))
}

/// Port of estimateAiUsage (lib/ai.js:277).
pub fn estimate_ai_usage(arg0: Value) -> Result<Value, String> {
    if arg0.is_null() {
        return Err("TypeError: Cannot read properties of null (reading 'useAi')".to_string());
    }
    let is_undefined_arg = is_undefined(&arg0);
    let get = |name: &str| -> Option<&Value> {
        if is_undefined_arg {
            None
        } else {
            prop_defined(&arg0, name)
        }
    };
    let use_ai = get("useAi").is_some_and(is_truthy);
    let available = get("aiAvailable").is_some_and(is_truthy);
    let will_use = use_ai && available;
    let prompt_units = |name: &str| -> Vec<u16> {
        match get(name) {
            None => Vec::new(),
            Some(v) if v.is_null() || is_undefined(v) => Vec::new(),
            Some(v) => js_to_string_units(v),
        }
    };
    let per_batch = text_tokens_units(&prompt_units("systemPrompt"))
        + text_tokens_units(&prompt_units("userPrompt"));
    let expected_raw = get("expectedOutputTokens").map_or(0.0, js_to_number);
    let expected = if expected_raw.is_nan() || expected_raw == 0.0 {
        0.0
    } else {
        expected_raw
    };
    let batches_raw = get("batches").map_or(1.0, js_to_number);
    let batches_candidate = if batches_raw.is_nan() || batches_raw == 0.0 {
        1.0
    } else {
        batches_raw
    };
    let batch_factor = if batches_candidate > 1.0 {
        batches_candidate
    } else {
        1.0
    };
    let input_tokens = if will_use {
        per_batch * batch_factor
    } else {
        0.0
    };
    let output_tokens = if will_use {
        let rounded = crate::js::math_round(expected);
        if rounded > 0.0 { rounded } else { 0.0 }
    } else {
        0.0
    };
    let mut out = Map::new();
    out.insert("willUseAi".into(), Value::Bool(will_use));
    out.insert(
        "mode".into(),
        Value::String(if will_use { "ai" } else { "local" }.to_string()),
    );
    out.insert("inputTokens".into(), crate::js::number(input_tokens));
    out.insert("outputTokens".into(), crate::js::number(output_tokens));
    out.insert(
        "totalTokens".into(),
        crate::js::number(input_tokens + output_tokens),
    );
    out.insert(
        "batches".into(),
        crate::js::number(if will_use { batch_factor } else { 0.0 }),
    );
    out.insert(
        "label".into(),
        get("label")
            .cloned()
            .unwrap_or_else(|| Value::String(String::new())),
    );
    Ok(Value::Object(out))
}

// ---- JSON extraction -----------------------------------------------------------------------

enum Jp {
    Null,
    Bool(bool),
    Num(f64),
    Str(Vec<u16>),
    Arr(Vec<Jp>),
    Obj(Vec<(Vec<u16>, Jp)>),
}

struct JsonParser<'a> {
    u: &'a [u16],
    i: usize,
}

fn hex_digit(c: u16) -> Option<u16> {
    match c {
        0x30..=0x39 => Some(c - 0x30),
        0x41..=0x46 => Some(c - 0x41 + 10),
        0x61..=0x66 => Some(c - 0x61 + 10),
        _ => None,
    }
}

impl JsonParser<'_> {
    fn skip_ws(&mut self) {
        while matches!(self.u.get(self.i), Some(0x20 | 0x09 | 0x0A | 0x0D)) {
            self.i += 1;
        }
    }

    fn value(&mut self) -> Option<Jp> {
        self.skip_ws();
        let c = *self.u.get(self.i)?;
        match c {
            0x7B => self.object(),
            0x5B => self.array(),
            0x22 => Some(Jp::Str(self.string()?)),
            0x74 => self.literal("true", Jp::Bool(true)),
            0x66 => self.literal("false", Jp::Bool(false)),
            0x6E => self.literal("null", Jp::Null),
            _ => self.number(),
        }
    }

    fn literal(&mut self, word: &str, val: Jp) -> Option<Jp> {
        let target = units_of_str(word);
        if self.u.get(self.i..self.i + target.len())? == target.as_slice() {
            self.i += target.len();
            Some(val)
        } else {
            None
        }
    }

    fn string(&mut self) -> Option<Vec<u16>> {
        self.i += 1;
        let mut out = Vec::new();
        loop {
            let c = *self.u.get(self.i)?;
            self.i += 1;
            match c {
                0x22 => return Some(out),
                0x5C => {
                    let e = *self.u.get(self.i)?;
                    self.i += 1;
                    match e {
                        0x22 => out.push(0x22),
                        0x5C => out.push(0x5C),
                        0x2F => out.push(0x2F),
                        0x62 => out.push(0x08),
                        0x66 => out.push(0x0C),
                        0x6E => out.push(0x0A),
                        0x72 => out.push(0x0D),
                        0x74 => out.push(0x09),
                        0x75 => {
                            let mut v = 0u16;
                            for _ in 0..4 {
                                let h = hex_digit(*self.u.get(self.i)?)?;
                                self.i += 1;
                                v = (v << 4) | h;
                            }
                            out.push(v);
                        }
                        _ => return None,
                    }
                }
                c if c < 0x20 => return None,
                c => out.push(c),
            }
        }
    }

    fn number(&mut self) -> Option<Jp> {
        let start = self.i;
        if self.u.get(self.i) == Some(&0x2D) {
            self.i += 1;
        }
        match *self.u.get(self.i)? {
            0x30 => self.i += 1,
            0x31..=0x39 => {
                self.i += 1;
                while matches!(self.u.get(self.i), Some(0x30..=0x39)) {
                    self.i += 1;
                }
            }
            _ => return None,
        }
        if self.u.get(self.i) == Some(&0x2E) {
            self.i += 1;
            if !matches!(self.u.get(self.i), Some(0x30..=0x39)) {
                return None;
            }
            while matches!(self.u.get(self.i), Some(0x30..=0x39)) {
                self.i += 1;
            }
        }
        if matches!(self.u.get(self.i), Some(0x65 | 0x45)) {
            self.i += 1;
            if matches!(self.u.get(self.i), Some(0x2B | 0x2D)) {
                self.i += 1;
            }
            if !matches!(self.u.get(self.i), Some(0x30..=0x39)) {
                return None;
            }
            while matches!(self.u.get(self.i), Some(0x30..=0x39)) {
                self.i += 1;
            }
        }
        let mut text = String::new();
        for &c in &self.u[start..self.i] {
            text.push(char::from(u8::try_from(c).ok()?));
        }
        Some(Jp::Num(text.parse::<f64>().ok()?))
    }

    fn array(&mut self) -> Option<Jp> {
        self.i += 1;
        let mut items = Vec::new();
        self.skip_ws();
        if self.u.get(self.i) == Some(&0x5D) {
            self.i += 1;
            return Some(Jp::Arr(items));
        }
        loop {
            items.push(self.value()?);
            self.skip_ws();
            match self.u.get(self.i) {
                Some(0x2C) => self.i += 1,
                Some(0x5D) => {
                    self.i += 1;
                    return Some(Jp::Arr(items));
                }
                _ => return None,
            }
        }
    }

    fn object(&mut self) -> Option<Jp> {
        self.i += 1;
        let mut pairs: Vec<(Vec<u16>, Jp)> = Vec::new();
        self.skip_ws();
        if self.u.get(self.i) == Some(&0x7D) {
            self.i += 1;
            return Some(Jp::Obj(pairs));
        }
        loop {
            self.skip_ws();
            if self.u.get(self.i) != Some(&0x22) {
                return None;
            }
            let key = self.string()?;
            self.skip_ws();
            if self.u.get(self.i) != Some(&0x3A) {
                return None;
            }
            self.i += 1;
            let val = self.value()?;
            if let Some(pos) = pairs.iter().position(|(k, _)| *k == key) {
                pairs[pos].1 = val;
            } else {
                pairs.push((key, val));
            }
            self.skip_ws();
            match self.u.get(self.i) {
                Some(0x2C) => self.i += 1,
                Some(0x7D) => {
                    self.i += 1;
                    return Some(Jp::Obj(pairs));
                }
                _ => return None,
            }
        }
    }
}

fn parse_json_units(units: &[u16]) -> Option<Jp> {
    let mut p = JsonParser { u: units, i: 0 };
    let v = p.value()?;
    p.skip_ws();
    if p.i == units.len() { Some(v) } else { None }
}

fn jp_to_value(jp: Jp) -> Value {
    match jp {
        Jp::Null => Value::Null,
        Jp::Bool(b) => Value::Bool(b),
        Jp::Num(n) => crate::js::number(n),
        Jp::Str(s) => crate::js::utf16_string(&s),
        Jp::Arr(items) => Value::Array(items.into_iter().map(jp_to_value).collect()),
        Jp::Obj(pairs) => {
            let mut map = Map::new();
            for (key, val) in pairs {
                let key =
                    String::from_utf16(&key).unwrap_or_else(|_| String::from_utf16_lossy(&key));
                map.insert(key, jp_to_value(val));
            }
            if map.len() == 1
                && map
                    .keys()
                    .next()
                    .is_some_and(|k| MARKER_KEYS.contains(&k.as_str()))
            {
                let mut wrap = Map::new();
                wrap.insert("$object".into(), Value::Object(map));
                Value::Object(wrap)
            } else {
                Value::Object(map)
            }
        }
    }
}

fn parse_json_object(units: &[u16]) -> Option<Value> {
    match parse_json_units(units)? {
        obj @ Jp::Obj(_) => Some(jp_to_value(obj)),
        _ => None,
    }
}

fn fold_json_letter(c: u16) -> u8 {
    match c {
        0x41..=0x5A => (c + 32) as u8,
        0x61..=0x7A => c as u8,
        0x17F => b's',
        0x237 => b'j',
        _ => 0,
    }
}

fn starts_json_word(units: &[u16], at: usize) -> bool {
    let target = *b"json";
    if at + 4 > units.len() {
        return false;
    }
    (0..4).all(|k| fold_json_letter(units[at + k]) == target[k])
}

/// Port of extractJsonObject (lib/ai.js:10).
pub fn extract_json_object(text: Value) -> Result<Value, String> {
    let Some(units) = js_string_units(&text) else {
        return Ok(Value::Null);
    };
    let mut cleaned: Vec<u16> = units;
    if cleaned.len() >= 3 && cleaned[..3] == [0x60, 0x60, 0x60] {
        let mut p = 3;
        if starts_json_word(&cleaned, p) {
            p += 4;
        }
        while p < cleaned.len() && is_js_ws(cleaned[p]) {
            p += 1;
        }
        cleaned.drain(..p);
    }
    let mut cut: Option<usize> = None;
    if cleaned.len() >= 3 {
        let mut i = 0;
        while i + 3 <= cleaned.len() {
            if cleaned[i] == 0x60
                && cleaned[i + 1] == 0x60
                && cleaned[i + 2] == 0x60
                && cleaned[i + 3..].iter().all(|&c| is_js_ws(c))
            {
                cut = Some(i);
                break;
            }
            i += 1;
        }
    }
    if let Some(i) = cut {
        cleaned.truncate(i);
    }
    let trimmed = trim_units(&cleaned).to_vec();
    if let Some(v) = parse_json_object(&trimmed) {
        return Ok(v);
    }
    let start = trimmed.iter().position(|&c| c == 0x7B);
    let end = trimmed.iter().rposition(|&c| c == 0x7D);
    if let (Some(start), Some(end)) = (start, end)
        && end > start
    {
        if let Some(v) = parse_json_object(&trimmed[start..=end]) {
            return Ok(v);
        }
        let mut depth = 0i32;
        let mut in_string = false;
        let mut escaped = false;
        let mut i = start;
        while i < trimmed.len() {
            let ch = trimmed[i];
            if in_string {
                if escaped {
                    escaped = false;
                } else if ch == 0x5C {
                    escaped = true;
                } else if ch == 0x22 {
                    in_string = false;
                }
            } else if ch == 0x22 {
                in_string = true;
            } else if ch == 0x7B {
                depth += 1;
            } else if ch == 0x7D {
                depth -= 1;
                if depth == 0 {
                    if let Some(v) = parse_json_object(&trimmed[start..=i]) {
                        return Ok(v);
                    }
                    break;
                }
            }
            i += 1;
        }
    }
    Ok(Value::Null)
}
