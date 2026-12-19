//! JS bindings for `lib/mod-compat.js`: generated from the signatures in `port.rs` by rust-anything.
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

/// `parseForgeModsToml`.
#[napi(js_name = "parseForgeModsToml")]
pub fn parse_forge_mods_toml(text: String) -> napi::Result<String> {
    crate::run(move || {
        let text = crate::js::from_json(&text)?;
        let out = port::parse_forge_mods_toml(text)?;
        crate::js::to_json(&out)
    })
}

/// `compareModVersions`.
#[napi(js_name = "compareModVersions")]
pub fn compare_mod_versions(left: String, right: String) -> napi::Result<String> {
    crate::run(move || {
        let left = crate::js::from_json(&left)?;
        let right = crate::js::from_json(&right)?;
        let out = port::compare_mod_versions(left, right)?;
        crate::js::to_json(&out)
    })
}

/// `evaluateFabricPredicate`.
#[napi(js_name = "evaluateFabricPredicate")]
pub fn evaluate_fabric_predicate(predicate: String, version: String) -> napi::Result<String> {
    crate::run(move || {
        let predicate = crate::js::from_json(&predicate)?;
        let version = crate::js::from_json(&version)?;
        let out = port::evaluate_fabric_predicate(predicate, version)?;
        crate::js::to_json(&out)
    })
}

/// `evaluateVersionRange`.
#[napi(js_name = "evaluateVersionRange")]
pub fn evaluate_version_range(range: String, version: String) -> napi::Result<String> {
    crate::run(move || {
        let range = crate::js::from_json(&range)?;
        let version = crate::js::from_json(&version)?;
        let out = port::evaluate_version_range(range, version)?;
        crate::js::to_json(&out)
    })
}

/// `collectModCompatibilityIssues`.
#[napi(js_name = "collectModCompatibilityIssues")]
pub fn collect_mod_compatibility_issues(infos: String) -> napi::Result<String> {
    crate::run(move || {
        let infos = crate::js::from_json(&infos)?;
        let out = port::collect_mod_compatibility_issues(infos)?;
        crate::js::to_json(&out)
    })
}

/// `newModCompatibilityIssues`.
#[napi(js_name = "newModCompatibilityIssues")]
pub fn new_mod_compatibility_issues(
    before_infos: String,
    after_infos: String,
) -> napi::Result<String> {
    crate::run(move || {
        let before_infos = crate::js::from_json(&before_infos)?;
        let after_infos = crate::js::from_json(&after_infos)?;
        let out = port::new_mod_compatibility_issues(before_infos, after_infos)?;
        crate::js::to_json(&out)
    })
}

/// `annotationIssues`.
#[napi(js_name = "annotationIssues")]
pub fn annotation_issues(mod_infos: String) -> napi::Result<String> {
    crate::run(move || {
        let mod_infos = crate::js::from_json(&mod_infos)?;
        let out = port::annotation_issues(mod_infos)?;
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

static S_PARSE_FORGE_MODS_TOML_0: wire::Schema = wire::Schema::Dyn;
static S_PARSE_FORGE_MODS_TOML_OUT: wire::Schema = wire::Schema::Dyn;

/// `parseForgeModsToml` over the binary wire.
#[napi(js_name = "parseForgeModsTomlWire")]
pub fn parse_forge_mods_toml_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let text: serde_json::Value = wire::read_value(r, &S_PARSE_FORGE_MODS_TOML_0)?;
        let out = &port::parse_forge_mods_toml(text)?;
        wire::write_value(w, out, &S_PARSE_FORGE_MODS_TOML_OUT)?;
        Ok(())
    })
}

static S_COMPARE_MOD_VERSIONS_0: wire::Schema = wire::Schema::Dyn;
static S_COMPARE_MOD_VERSIONS_1: wire::Schema = wire::Schema::Dyn;
static S_COMPARE_MOD_VERSIONS_OUT: wire::Schema = wire::Schema::Dyn;

/// `compareModVersions` over the binary wire.
#[napi(js_name = "compareModVersionsWire")]
pub fn compare_mod_versions_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let left: serde_json::Value = wire::read_value(r, &S_COMPARE_MOD_VERSIONS_0)?;
        let right: serde_json::Value = wire::read_value(r, &S_COMPARE_MOD_VERSIONS_1)?;
        let out = &port::compare_mod_versions(left, right)?;
        wire::write_value(w, out, &S_COMPARE_MOD_VERSIONS_OUT)?;
        Ok(())
    })
}

static S_EVALUATE_FABRIC_PREDICATE_0: wire::Schema = wire::Schema::Dyn;
static S_EVALUATE_FABRIC_PREDICATE_1: wire::Schema = wire::Schema::Dyn;
static S_EVALUATE_FABRIC_PREDICATE_OUT: wire::Schema = wire::Schema::Dyn;

/// `evaluateFabricPredicate` over the binary wire.
#[napi(js_name = "evaluateFabricPredicateWire")]
pub fn evaluate_fabric_predicate_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let predicate: serde_json::Value = wire::read_value(r, &S_EVALUATE_FABRIC_PREDICATE_0)?;
        let version: serde_json::Value = wire::read_value(r, &S_EVALUATE_FABRIC_PREDICATE_1)?;
        let out = &port::evaluate_fabric_predicate(predicate, version)?;
        wire::write_value(w, out, &S_EVALUATE_FABRIC_PREDICATE_OUT)?;
        Ok(())
    })
}

static S_EVALUATE_VERSION_RANGE_0: wire::Schema = wire::Schema::Dyn;
static S_EVALUATE_VERSION_RANGE_1: wire::Schema = wire::Schema::Dyn;
static S_EVALUATE_VERSION_RANGE_OUT: wire::Schema = wire::Schema::Dyn;

/// `evaluateVersionRange` over the binary wire.
#[napi(js_name = "evaluateVersionRangeWire")]
pub fn evaluate_version_range_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let range: serde_json::Value = wire::read_value(r, &S_EVALUATE_VERSION_RANGE_0)?;
        let version: serde_json::Value = wire::read_value(r, &S_EVALUATE_VERSION_RANGE_1)?;
        let out = &port::evaluate_version_range(range, version)?;
        wire::write_value(w, out, &S_EVALUATE_VERSION_RANGE_OUT)?;
        Ok(())
    })
}

static S_COLLECT_MOD_COMPATIBILITY_ISSUES_0: wire::Schema = wire::Schema::Dyn;
static S_COLLECT_MOD_COMPATIBILITY_ISSUES_OUT: wire::Schema = wire::Schema::Dyn;

/// `collectModCompatibilityIssues` over the binary wire.
#[napi(js_name = "collectModCompatibilityIssuesWire")]
pub fn collect_mod_compatibility_issues_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let infos: serde_json::Value = wire::read_value(r, &S_COLLECT_MOD_COMPATIBILITY_ISSUES_0)?;
        let out = &port::collect_mod_compatibility_issues(infos)?;
        wire::write_value(w, out, &S_COLLECT_MOD_COMPATIBILITY_ISSUES_OUT)?;
        Ok(())
    })
}

static S_NEW_MOD_COMPATIBILITY_ISSUES_0: wire::Schema = wire::Schema::Dyn;
static S_NEW_MOD_COMPATIBILITY_ISSUES_1: wire::Schema = wire::Schema::Dyn;
static S_NEW_MOD_COMPATIBILITY_ISSUES_OUT: wire::Schema = wire::Schema::Dyn;

/// `newModCompatibilityIssues` over the binary wire.
#[napi(js_name = "newModCompatibilityIssuesWire")]
pub fn new_mod_compatibility_issues_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let before_infos: serde_json::Value =
            wire::read_value(r, &S_NEW_MOD_COMPATIBILITY_ISSUES_0)?;
        let after_infos: serde_json::Value =
            wire::read_value(r, &S_NEW_MOD_COMPATIBILITY_ISSUES_1)?;
        let out = &port::new_mod_compatibility_issues(before_infos, after_infos)?;
        wire::write_value(w, out, &S_NEW_MOD_COMPATIBILITY_ISSUES_OUT)?;
        Ok(())
    })
}

static S_ANNOTATION_ISSUES_0: wire::Schema = wire::Schema::Dyn;
static S_ANNOTATION_ISSUES_OUT: wire::Schema = wire::Schema::Dyn;

/// `annotationIssues` over the binary wire.
#[napi(js_name = "annotationIssuesWire")]
pub fn annotation_issues_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let mod_infos: serde_json::Value = wire::read_value(r, &S_ANNOTATION_ISSUES_0)?;
        let out = &port::annotation_issues(mod_infos)?;
        wire::write_value(w, out, &S_ANNOTATION_ISSUES_OUT)?;
        Ok(())
    })
}
