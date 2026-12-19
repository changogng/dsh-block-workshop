//! JS bindings for `lib/modrinth.js`: generated from the signatures in `port.rs` by rust-anything.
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

/// `normalizeSearchHit`.
#[napi(js_name = "normalizeSearchHit")]
pub fn normalize_search_hit(hit: String) -> napi::Result<String> {
    crate::run(move || {
        let hit = crate::js::from_json(&hit)?;
        let out = port::normalize_search_hit(hit)?;
        crate::js::to_json(&out)
    })
}

/// `markdownToPlain`.
#[napi(js_name = "markdownToPlain")]
pub fn markdown_to_plain(markdown: String) -> napi::Result<String> {
    crate::run(move || {
        let markdown = crate::js::from_json(&markdown)?;
        let out = port::markdown_to_plain(markdown)?;
        crate::js::to_json(&out)
    })
}

/// `normalizeProject`.
#[napi(js_name = "normalizeProject")]
pub fn normalize_project(project: String) -> napi::Result<String> {
    crate::run(move || {
        let project = crate::js::from_json(&project)?;
        let out = port::normalize_project(project)?;
        crate::js::to_json(&out)
    })
}

/// `primaryFile`.
#[napi(js_name = "primaryFile")]
pub fn primary_file(version: String) -> napi::Result<String> {
    crate::run(move || {
        let version = crate::js::from_json(&version)?;
        let out = port::primary_file(version)?;
        crate::js::to_json(&out)
    })
}

/// `normalizeVersion`.
#[napi(js_name = "normalizeVersion")]
pub fn normalize_version(version: String) -> napi::Result<String> {
    crate::run(move || {
        let version = crate::js::from_json(&version)?;
        let out = port::normalize_version(version)?;
        crate::js::to_json(&out)
    })
}

/// `isVersionCompatible`.
#[napi(js_name = "isVersionCompatible")]
pub fn is_version_compatible(
    version: String,
    target: String,
    kind: String,
) -> napi::Result<String> {
    crate::run(move || {
        let version = crate::js::from_json(&version)?;
        let target = crate::js::from_json(&target)?;
        let kind = crate::js::from_json(&kind)?;
        let out = port::is_version_compatible(version, target, kind)?;
        crate::js::to_json(&out)
    })
}

/// `listCompatibleVersions`.
#[napi(js_name = "listCompatibleVersions")]
pub fn list_compatible_versions(
    versions: String,
    target: String,
    kind: String,
    arg3: String,
) -> napi::Result<String> {
    crate::run(move || {
        let versions = crate::js::from_json(&versions)?;
        let target = crate::js::from_json(&target)?;
        let kind = crate::js::from_json(&kind)?;
        let arg3 = crate::js::from_json(&arg3)?;
        let out = port::list_compatible_versions(versions, target, kind, arg3)?;
        crate::js::to_json(&out)
    })
}

/// `pickLatestCompatible`.
#[napi(js_name = "pickLatestCompatible")]
pub fn pick_latest_compatible(
    versions: String,
    target: String,
    kind: String,
    options: String,
) -> napi::Result<String> {
    crate::run(move || {
        let versions = crate::js::from_json(&versions)?;
        let target = crate::js::from_json(&target)?;
        let kind = crate::js::from_json(&kind)?;
        let options = crate::js::from_json(&options)?;
        let out = port::pick_latest_compatible(versions, target, kind, options)?;
        crate::js::to_json(&out)
    })
}

/// `buildSearchFacets`.
#[napi(js_name = "buildSearchFacets")]
pub fn build_search_facets(kind: String, target: String) -> napi::Result<String> {
    crate::run(move || {
        let kind = crate::js::from_json(&kind)?;
        let target = crate::js::from_json(&target)?;
        let out = port::build_search_facets(kind, target)?;
        crate::js::to_json(&out)
    })
}

/// `buildVersionFilters`.
#[napi(js_name = "buildVersionFilters")]
pub fn build_version_filters(kind: String, target: String) -> napi::Result<String> {
    crate::run(move || {
        let kind = crate::js::from_json(&kind)?;
        let target = crate::js::from_json(&target)?;
        let out = port::build_version_filters(kind, target)?;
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

static S_NORMALIZE_SEARCH_HIT_0: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_SEARCH_HIT_OUT: wire::Schema = wire::Schema::Dyn;

/// `normalizeSearchHit` over the binary wire.
#[napi(js_name = "normalizeSearchHitWire")]
pub fn normalize_search_hit_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let hit: serde_json::Value = wire::read_value(r, &S_NORMALIZE_SEARCH_HIT_0)?;
        let out = &port::normalize_search_hit(hit)?;
        wire::write_value(w, out, &S_NORMALIZE_SEARCH_HIT_OUT)?;
        Ok(())
    })
}

static S_MARKDOWN_TO_PLAIN_0: wire::Schema = wire::Schema::Dyn;
static S_MARKDOWN_TO_PLAIN_OUT: wire::Schema = wire::Schema::Dyn;

/// `markdownToPlain` over the binary wire.
#[napi(js_name = "markdownToPlainWire")]
pub fn markdown_to_plain_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let markdown: serde_json::Value = wire::read_value(r, &S_MARKDOWN_TO_PLAIN_0)?;
        let out = &port::markdown_to_plain(markdown)?;
        wire::write_value(w, out, &S_MARKDOWN_TO_PLAIN_OUT)?;
        Ok(())
    })
}

static S_NORMALIZE_PROJECT_0: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_PROJECT_OUT: wire::Schema = wire::Schema::Dyn;

/// `normalizeProject` over the binary wire.
#[napi(js_name = "normalizeProjectWire")]
pub fn normalize_project_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let project: serde_json::Value = wire::read_value(r, &S_NORMALIZE_PROJECT_0)?;
        let out = &port::normalize_project(project)?;
        wire::write_value(w, out, &S_NORMALIZE_PROJECT_OUT)?;
        Ok(())
    })
}

static S_PRIMARY_FILE_0: wire::Schema = wire::Schema::Dyn;
static S_PRIMARY_FILE_OUT: wire::Schema = wire::Schema::Dyn;

/// `primaryFile` over the binary wire.
#[napi(js_name = "primaryFileWire")]
pub fn primary_file_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let version: serde_json::Value = wire::read_value(r, &S_PRIMARY_FILE_0)?;
        let out = &port::primary_file(version)?;
        wire::write_value(w, out, &S_PRIMARY_FILE_OUT)?;
        Ok(())
    })
}

static S_NORMALIZE_VERSION_0: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_VERSION_OUT: wire::Schema = wire::Schema::Dyn;

/// `normalizeVersion` over the binary wire.
#[napi(js_name = "normalizeVersionWire")]
pub fn normalize_version_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let version: serde_json::Value = wire::read_value(r, &S_NORMALIZE_VERSION_0)?;
        let out = &port::normalize_version(version)?;
        wire::write_value(w, out, &S_NORMALIZE_VERSION_OUT)?;
        Ok(())
    })
}

static S_IS_VERSION_COMPATIBLE_0: wire::Schema = wire::Schema::Dyn;
static S_IS_VERSION_COMPATIBLE_1: wire::Schema = wire::Schema::Dyn;
static S_IS_VERSION_COMPATIBLE_2: wire::Schema = wire::Schema::Dyn;
static S_IS_VERSION_COMPATIBLE_OUT: wire::Schema = wire::Schema::Dyn;

/// `isVersionCompatible` over the binary wire.
#[napi(js_name = "isVersionCompatibleWire")]
pub fn is_version_compatible_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let version: serde_json::Value = wire::read_value(r, &S_IS_VERSION_COMPATIBLE_0)?;
        let target: serde_json::Value = wire::read_value(r, &S_IS_VERSION_COMPATIBLE_1)?;
        let kind: serde_json::Value = wire::read_value(r, &S_IS_VERSION_COMPATIBLE_2)?;
        let out = &port::is_version_compatible(version, target, kind)?;
        wire::write_value(w, out, &S_IS_VERSION_COMPATIBLE_OUT)?;
        Ok(())
    })
}

static S_LIST_COMPATIBLE_VERSIONS_0: wire::Schema = wire::Schema::Dyn;
static S_LIST_COMPATIBLE_VERSIONS_1: wire::Schema = wire::Schema::Dyn;
static S_LIST_COMPATIBLE_VERSIONS_2: wire::Schema = wire::Schema::Dyn;
static S_LIST_COMPATIBLE_VERSIONS_3: wire::Schema = wire::Schema::Dyn;
static S_LIST_COMPATIBLE_VERSIONS_OUT: wire::Schema = wire::Schema::Dyn;

/// `listCompatibleVersions` over the binary wire.
#[napi(js_name = "listCompatibleVersionsWire")]
pub fn list_compatible_versions_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let versions: serde_json::Value = wire::read_value(r, &S_LIST_COMPATIBLE_VERSIONS_0)?;
        let target: serde_json::Value = wire::read_value(r, &S_LIST_COMPATIBLE_VERSIONS_1)?;
        let kind: serde_json::Value = wire::read_value(r, &S_LIST_COMPATIBLE_VERSIONS_2)?;
        let arg3: serde_json::Value = wire::read_value(r, &S_LIST_COMPATIBLE_VERSIONS_3)?;
        let out = &port::list_compatible_versions(versions, target, kind, arg3)?;
        wire::write_value(w, out, &S_LIST_COMPATIBLE_VERSIONS_OUT)?;
        Ok(())
    })
}

static S_PICK_LATEST_COMPATIBLE_0: wire::Schema = wire::Schema::Dyn;
static S_PICK_LATEST_COMPATIBLE_1: wire::Schema = wire::Schema::Dyn;
static S_PICK_LATEST_COMPATIBLE_2: wire::Schema = wire::Schema::Dyn;
static S_PICK_LATEST_COMPATIBLE_3: wire::Schema = wire::Schema::Dyn;
static S_PICK_LATEST_COMPATIBLE_OUT: wire::Schema = wire::Schema::Dyn;

/// `pickLatestCompatible` over the binary wire.
#[napi(js_name = "pickLatestCompatibleWire")]
pub fn pick_latest_compatible_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let versions: serde_json::Value = wire::read_value(r, &S_PICK_LATEST_COMPATIBLE_0)?;
        let target: serde_json::Value = wire::read_value(r, &S_PICK_LATEST_COMPATIBLE_1)?;
        let kind: serde_json::Value = wire::read_value(r, &S_PICK_LATEST_COMPATIBLE_2)?;
        let options: serde_json::Value = wire::read_value(r, &S_PICK_LATEST_COMPATIBLE_3)?;
        let out = &port::pick_latest_compatible(versions, target, kind, options)?;
        wire::write_value(w, out, &S_PICK_LATEST_COMPATIBLE_OUT)?;
        Ok(())
    })
}

static S_BUILD_SEARCH_FACETS_0: wire::Schema = wire::Schema::Dyn;
static S_BUILD_SEARCH_FACETS_1: wire::Schema = wire::Schema::Dyn;
static S_BUILD_SEARCH_FACETS_OUT: wire::Schema = wire::Schema::Dyn;

/// `buildSearchFacets` over the binary wire.
#[napi(js_name = "buildSearchFacetsWire")]
pub fn build_search_facets_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let kind: serde_json::Value = wire::read_value(r, &S_BUILD_SEARCH_FACETS_0)?;
        let target: serde_json::Value = wire::read_value(r, &S_BUILD_SEARCH_FACETS_1)?;
        let out = &port::build_search_facets(kind, target)?;
        wire::write_value(w, out, &S_BUILD_SEARCH_FACETS_OUT)?;
        Ok(())
    })
}

static S_BUILD_VERSION_FILTERS_0: wire::Schema = wire::Schema::Dyn;
static S_BUILD_VERSION_FILTERS_1: wire::Schema = wire::Schema::Dyn;
static S_BUILD_VERSION_FILTERS_OUT: wire::Schema = wire::Schema::Dyn;

/// `buildVersionFilters` over the binary wire.
#[napi(js_name = "buildVersionFiltersWire")]
pub fn build_version_filters_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let kind: serde_json::Value = wire::read_value(r, &S_BUILD_VERSION_FILTERS_0)?;
        let target: serde_json::Value = wire::read_value(r, &S_BUILD_VERSION_FILTERS_1)?;
        let out = &port::build_version_filters(kind, target)?;
        wire::write_value(w, out, &S_BUILD_VERSION_FILTERS_OUT)?;
        Ok(())
    })
}
