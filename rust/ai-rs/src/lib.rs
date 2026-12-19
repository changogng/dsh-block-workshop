//! JS bindings for `lib/ai.js`: generated from the signatures in `port.rs` by rust-anything.
//! Regenerate with `rust-anything refresh` after changing them.

use napi_derive::napi;

pub mod js;
pub mod port;
pub mod wire;

#[allow(unused_imports)]
use serde_json::Value;

/// rusty_alloc: faster than the system allocator per call, and batches on all cores do
/// not serialize on it.
#[cfg(feature = "global-allocator")]
#[global_allocator]
static GLOBAL: rusty_alloc_api::RustyAlloc = rusty_alloc_api::RustyAlloc;

pub mod utf16;

fn panic_message(payload: &(dyn std::any::Any + Send)) -> String {
    payload
        .downcast_ref::<&str>()
        .map(|s| (*s).to_string())
        .or_else(|| payload.downcast_ref::<String>().cloned())
        .unwrap_or_else(|| "unknown panic".into())
}

#[allow(dead_code)]
fn run<T>(f: impl FnOnce() -> Result<T, String>) -> napi::Result<T> {
    match std::panic::catch_unwind(std::panic::AssertUnwindSafe(f)) {
        Ok(result) => result.map_err(napi::Error::from_reason),
        Err(payload) => Err(napi::Error::from_reason(format!(
            "Rust panic: {}",
            panic_message(&*payload)
        ))),
    }
}

/// `containsCjk`.
#[napi(js_name = "containsCjk")]
pub fn contains_cjk(text: String) -> napi::Result<String> {
    crate::run(move || {
        let text = crate::js::from_json(&text)?;
        let out = port::contains_cjk(text)?;
        crate::js::to_json(&out)
    })
}

/// `estimateTextTokens`.
#[napi(js_name = "estimateTextTokens")]
pub fn estimate_text_tokens(text: String) -> napi::Result<String> {
    crate::run(move || {
        let text = crate::js::from_json(&text)?;
        let out = port::estimate_text_tokens(text)?;
        crate::js::to_json(&out)
    })
}

/// `heuristicSearchPlan`.
#[napi(js_name = "heuristicSearchPlan")]
pub fn heuristic_search_plan(kind: String, query: String) -> napi::Result<String> {
    crate::run(move || {
        let kind = crate::js::from_json(&kind)?;
        let query = crate::js::from_json(&query)?;
        let out = port::heuristic_search_plan(kind, query)?;
        crate::js::to_json(&out)
    })
}

/// `normalizeSearchPlan`.
#[napi(js_name = "normalizeSearchPlan")]
pub fn normalize_search_plan(value: String, query: String) -> napi::Result<String> {
    crate::run(move || {
        let value = crate::js::from_json(&value)?;
        let query = crate::js::from_json(&query)?;
        let out = port::normalize_search_plan(value, query)?;
        crate::js::to_json(&out)
    })
}

/// `estimateAiUsage`.
#[napi(js_name = "estimateAiUsage")]
pub fn estimate_ai_usage(arg0: String) -> napi::Result<String> {
    crate::run(move || {
        let arg0 = crate::js::from_json(&arg0)?;
        let out = port::estimate_ai_usage(arg0)?;
        crate::js::to_json(&out)
    })
}

/// `extractJsonObject`.
#[napi(js_name = "extractJsonObject")]
pub fn extract_json_object(text: String) -> napi::Result<String> {
    crate::run(move || {
        let text = crate::js::from_json(&text)?;
        let out = port::extract_json_object(text)?;
        crate::js::to_json(&out)
    })
}

// ---- the binary wire ------------------------------------------------------------------------

type WireBuffers = (
    napi::bindgen_prelude::Uint8Array,
    napi::bindgen_prelude::Uint8Array,
    napi::bindgen_prelude::Uint32Array,
);

thread_local! {
    static WIRE: std::cell::RefCell<Option<WireBuffers>> = const { std::cell::RefCell::new(None) };
    static PENDING: std::cell::RefCell<Vec<u8>> = const { std::cell::RefCell::new(Vec::new()) };
    static SCRATCH: std::cell::RefCell<Vec<u8>> = const { std::cell::RefCell::new(Vec::new()) };
}

/// Registers the argument, result and argument-length buffers `index.cjs` uses.
#[napi(js_name = "rustAnythingWireInit")]
pub fn rust_anything_wire_init(
    input: napi::bindgen_prelude::Uint8Array,
    output: napi::bindgen_prelude::Uint8Array,
    mut len: napi::bindgen_prelude::Uint32Array,
) {
    WIRE.with(|w| {
        let mut w = w.borrow_mut();
        if let Some((_, _, old)) = w.as_mut() {
            // SAFETY: the call is synchronous; JS does not touch `wLen` until it returns.
            let old = unsafe { old.as_mut() };
            if let Some(owner) = old.get_mut(1) {
                *owner = 0;
            }
        }
        // SAFETY: the call is synchronous; JS does not touch `wLen` until it returns.
        if let Some(owner) = unsafe { len.as_mut() }.get_mut(1) {
            *owner = 1;
        }
        *w = Some((input, output, len));
    });
}

/// Copies a result that did not fit into the (now larger) result buffer.
#[napi(js_name = "rustAnythingWireFlush")]
pub fn rust_anything_wire_flush() -> f64 {
    let bytes = PENDING.with(|p| std::mem::take(&mut *p.borrow_mut()));
    WIRE.with(|w| {
        let mut w = w.borrow_mut();
        let Some((_, output, _)) = w.as_mut() else {
            return -1.0;
        };
        // SAFETY: the call is synchronous; JS does not touch `output` until it returns.
        let out = unsafe { output.as_mut() };
        let n = bytes.len().min(out.len());
        out[..n].copy_from_slice(&bytes[..n]);
        n as f64
    })
}

/// Reads the argument bytes (`wLen[0]` of them), runs `f`, and writes its result; a negative
/// return is the size of a result that did not fit, kept for `rustAnythingWireFlush`.
fn wire_io(
    f: impl FnOnce(&mut wire::Reader, &mut wire::Writer) -> Result<(), String>,
) -> napi::Result<f64> {
    WIRE.with(|cell| {
        let mut guard = cell.borrow_mut();
        let Some((input, output, len)) = guard.as_mut() else {
            return Err(napi::Error::from_reason(
                "rust-anything: the wire buffers are not registered",
            ));
        };
        let len = (len.first().copied().unwrap_or(0) as usize).min(input.len());
        let mut w = wire::Writer(SCRATCH.with(|s| std::mem::take(&mut *s.borrow_mut())));
        w.0.clear();
        let result = run(|| f(&mut wire::Reader::new(&input[..len]), &mut w));
        let keep = |w: wire::Writer| SCRATCH.with(|s| *s.borrow_mut() = w.0);
        match result {
            // A result of another shape than the TS type: JS runs the call through JSON.
            Err(e) if e.reason.starts_with(wire::MISMATCH) => {
                keep(w);
                return Ok(f64::NAN);
            }
            Err(e) => {
                keep(w);
                let mut m = wire::Writer::default();
                m.string16(&e.reason);
                // SAFETY: the call is synchronous; JS does not touch `output` until it returns.
                let out = unsafe { output.as_mut() };
                if m.0.len() > out.len() {
                    return Err(e);
                }
                out[..m.0.len()].copy_from_slice(&m.0);
                return Ok(f64::INFINITY);
            }
            Ok(()) => {}
        }
        // SAFETY: the call is synchronous; JS does not touch `output` until it returns.
        let out = unsafe { output.as_mut() };
        let n = w.0.len();
        if n > out.len() {
            PENDING.with(|p| *p.borrow_mut() = w.0);
            return Ok(-(n as f64));
        }
        out[..n].copy_from_slice(&w.0);
        keep(w);
        Ok(n as f64)
    })
}

static S_CONTAINS_CJK_0: wire::Schema = wire::Schema::Dyn;
static S_CONTAINS_CJK_OUT: wire::Schema = wire::Schema::Dyn;

/// `containsCjk` over the binary wire.
#[napi(js_name = "containsCjkWire")]
pub fn contains_cjk_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let text: serde_json::Value = wire::read_value(r, &S_CONTAINS_CJK_0)?;
        let out = &port::contains_cjk(text)?;
        wire::write_value(w, out, &S_CONTAINS_CJK_OUT)?;
        Ok(())
    })
}

static S_ESTIMATE_TEXT_TOKENS_0: wire::Schema = wire::Schema::Dyn;
static S_ESTIMATE_TEXT_TOKENS_OUT: wire::Schema = wire::Schema::Dyn;

/// `estimateTextTokens` over the binary wire.
#[napi(js_name = "estimateTextTokensWire")]
pub fn estimate_text_tokens_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let text: serde_json::Value = wire::read_value(r, &S_ESTIMATE_TEXT_TOKENS_0)?;
        let out = &port::estimate_text_tokens(text)?;
        wire::write_value(w, out, &S_ESTIMATE_TEXT_TOKENS_OUT)?;
        Ok(())
    })
}

static S_HEURISTIC_SEARCH_PLAN_0: wire::Schema = wire::Schema::Dyn;
static S_HEURISTIC_SEARCH_PLAN_1: wire::Schema = wire::Schema::Dyn;
static S_HEURISTIC_SEARCH_PLAN_OUT: wire::Schema = wire::Schema::Dyn;

/// `heuristicSearchPlan` over the binary wire.
#[napi(js_name = "heuristicSearchPlanWire")]
pub fn heuristic_search_plan_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let kind: serde_json::Value = wire::read_value(r, &S_HEURISTIC_SEARCH_PLAN_0)?;
        let query: serde_json::Value = wire::read_value(r, &S_HEURISTIC_SEARCH_PLAN_1)?;
        let out = &port::heuristic_search_plan(kind, query)?;
        wire::write_value(w, out, &S_HEURISTIC_SEARCH_PLAN_OUT)?;
        Ok(())
    })
}

static S_NORMALIZE_SEARCH_PLAN_0: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_SEARCH_PLAN_1: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_SEARCH_PLAN_OUT: wire::Schema = wire::Schema::Dyn;

/// `normalizeSearchPlan` over the binary wire.
#[napi(js_name = "normalizeSearchPlanWire")]
pub fn normalize_search_plan_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let value: serde_json::Value = wire::read_value(r, &S_NORMALIZE_SEARCH_PLAN_0)?;
        let query: serde_json::Value = wire::read_value(r, &S_NORMALIZE_SEARCH_PLAN_1)?;
        let out = &port::normalize_search_plan(value, query)?;
        wire::write_value(w, out, &S_NORMALIZE_SEARCH_PLAN_OUT)?;
        Ok(())
    })
}

static S_ESTIMATE_AI_USAGE_0: wire::Schema = wire::Schema::Dyn;
static S_ESTIMATE_AI_USAGE_OUT: wire::Schema = wire::Schema::Dyn;

/// `estimateAiUsage` over the binary wire.
#[napi(js_name = "estimateAiUsageWire")]
pub fn estimate_ai_usage_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let arg0: serde_json::Value = wire::read_value(r, &S_ESTIMATE_AI_USAGE_0)?;
        let out = &port::estimate_ai_usage(arg0)?;
        wire::write_value(w, out, &S_ESTIMATE_AI_USAGE_OUT)?;
        Ok(())
    })
}

static S_EXTRACT_JSON_OBJECT_0: wire::Schema = wire::Schema::Dyn;
static S_EXTRACT_JSON_OBJECT_OUT: wire::Schema = wire::Schema::Dyn;

/// `extractJsonObject` over the binary wire.
#[napi(js_name = "extractJsonObjectWire")]
pub fn extract_json_object_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let text: serde_json::Value = wire::read_value(r, &S_EXTRACT_JSON_OBJECT_0)?;
        let out = &port::extract_json_object(text)?;
        wire::write_value(w, out, &S_EXTRACT_JSON_OBJECT_OUT)?;
        Ok(())
    })
}
