//! Regression checks for the pure ai.js helpers, run against the Rust port directly.

use ai_rs::port::*;
use serde_json::{Value, json};

fn text(s: &str) -> Value {
    Value::String(s.to_string())
}

#[test]
fn cjk_ranges_keep_lone_surrogates() {
    assert_eq!(contains_cjk(text("abc")).unwrap(), json!(false));
    assert_eq!(contains_cjk(text("优化")).unwrap(), json!(true));
    assert_eq!(contains_cjk(text("𠀀")).unwrap(), json!(false));
    assert_eq!(
        contains_cjk(json!({"$utf16": [0xD800]})).unwrap(),
        json!(false)
    );
    assert_eq!(contains_cjk(Value::Null).unwrap(), json!(false));
    assert_eq!(contains_cjk(json!([1, "优"])).unwrap(), json!(true));
}

#[test]
fn token_estimates_follow_code_points() {
    assert_eq!(estimate_text_tokens(text("")).unwrap(), json!(0));
    assert_eq!(estimate_text_tokens(text("你好")).unwrap(), json!(2));
    assert_eq!(estimate_text_tokens(text("hello")).unwrap(), json!(2));
    assert_eq!(estimate_text_tokens(text("😀")).unwrap(), json!(1));
    assert_eq!(estimate_text_tokens(Value::Null).unwrap(), json!(0));
}

#[test]
fn plan_helpers_cover_glossary_and_dedupe() {
    let plan = heuristic_search_plan(Value::Null, text("流畅优化光影")).unwrap();
    assert_eq!(
        plan["keywords"],
        json!(["optimization performance", "shaders", "optimization"])
    );
    assert_eq!(plan["aiMode"], json!("heuristic"));
    let plan = normalize_search_plan(
        json!({"keywords": ["  Sodium   Plus ", "sodium plus", "钠", "x"], "summary_zh": "摘要"}),
        text(""),
    )
    .unwrap();
    assert_eq!(plan["keywords"], json!(["Sodium Plus", "x"]));
    assert_eq!(plan["summaryZh"], json!("摘要"));
}

#[test]
fn extraction_handles_fences_and_braces_in_prose() {
    let v = extract_json_object(text(
        r#"```JSON
{"a": 1}
```"#,
    ))
    .unwrap();
    assert_eq!(v, json!({"a": 1}));
    let v = extract_json_object(text(r#"say {"a": "}"} tail {x}"#)).unwrap();
    assert_eq!(v, json!({"a": "}"}));
    assert_eq!(extract_json_object(text("no json")), Ok(Value::Null));
    let v = extract_json_object(text(r#"{"$num":"NaN"}"#)).unwrap();
    assert_eq!(v, json!({"$object": {"$num": "NaN"}}));
    let v = extract_json_object(text(r#"{"a":"\ud800"}"#)).unwrap();
    assert_eq!(v, json!({"a": {"$utf16": [0xD800]}}));
}

#[test]
fn usage_converts_numbers_like_js() {
    let v = estimate_ai_usage(json!({"useAi": 1, "aiAvailable": "x", "batches": "2",
        "expectedOutputTokens": 2.5, "label": null}))
    .unwrap();
    assert_eq!(v["willUseAi"], json!(true));
    assert_eq!(v["batches"], json!(2));
    assert_eq!(v["outputTokens"], json!(3));
    assert_eq!(v["label"], Value::Null);
    assert!(estimate_ai_usage(Value::Null).is_err());
    assert_eq!(
        estimate_ai_usage(json!({"$undefined": true})).unwrap()["batches"],
        json!(0)
    );
}
